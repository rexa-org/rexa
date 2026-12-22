"""reXa OCR service.

Reads a coupon or reward screenshot with Tesseract, asks an OpenAI-compatible
model to turn the text into a reward record, and optionally generates a cover
image that is stored on Cloudinary. The web app calls POST /api/process-image.
"""
import base64
import io
import json
import os
import re
import shutil
import tempfile

import cloudinary
import cloudinary.uploader
import pytesseract
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from openai import OpenAI
from PIL import Image

app = Flask(__name__)
CORS(app)

tesseract_path = shutil.which("tesseract")
if tesseract_path:
    pytesseract.pytesseract.tesseract_cmd = tesseract_path
else:
    print("Warning: tesseract not found in PATH.")

cloudinary.config(
    cloud_name=os.environ.get("CLOUD_NAME"),
    api_key=os.environ.get("CLOUDINARY_API_KEY"),
    api_secret=os.environ.get("CLOUDINARY_API_SECRET"),
)

client = OpenAI(
    api_key=os.environ.get("OPENAI_API_KEY"),
    base_url=os.environ.get("OPENAI_BASE_URL"),
)

TEXT_MODEL = os.environ.get("OCR_TEXT_MODEL", "provider-1/gemma-2-27b-it")
IMAGE_MODEL = os.environ.get("OCR_IMAGE_MODEL", "provider-4/imagen-4")

SYSTEM_PROMPT = """
Extract a coupon code from the user's message and respond in this strict JSON format:
{
  "name": "Extracted from context if available, else a name based on the context",
  "description": "Short description or summary of the offer",
  "cupon-code": "The extracted coupon code, or 'No coupon code found', or 'Masked, ask user to unmask and upload screenshot'",
  "category": "Inferred category such as shopping, food or travel, else null",
  "image_url": "Filled in after image generation",
  "expiry_date": "The coupon's expiry date, or null"
}
If there is no coupon code, write "cupon-code": "No coupon code found".
If the code is masked or hidden, write "cupon-code": "Masked, ask user to unmask and upload screenshot".
"""


def decode_base64_image(image_data):
    if image_data.startswith("data:image"):
        image_data = image_data.split(",", 1)[1]
    return Image.open(io.BytesIO(base64.b64decode(image_data)))


def extract_text_from_image(image):
    with tempfile.NamedTemporaryFile(suffix=".png") as tmp:
        image.save(tmp.name)
        return pytesseract.image_to_string(tmp.name)


def upload_to_cloudinary(image_base64):
    try:
        result = cloudinary.uploader.upload(
            f"data:image/png;base64,{image_base64}", folder="rewards_screenshots"
        )
        return result["secure_url"]
    except Exception as e:
        print(f"Cloudinary upload error: {e}")
        return None


def generate_cover_image(reward):
    description = reward.get("description")
    if not description or not os.environ.get("OPENAI_API_KEY"):
        return None
    prompt = f"{description}. Generate an image for this offer titled: {reward.get('name')}"
    try:
        result = client.images.generate(model=IMAGE_MODEL, prompt=prompt, n=1, size="1024x1024")
        image_bytes = requests.get(result.data[0].url, timeout=30).content
        return upload_to_cloudinary(base64.b64encode(image_bytes).decode("utf-8"))
    except Exception as e:
        print(f"Image generation/upload failed: {e}")
        return None


def parse_reward(ocr_text):
    response = client.chat.completions.create(
        model=TEXT_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Output the strict JSON format for: '{ocr_text}'. Respond with JSON only."},
        ],
    )
    content = response.choices[0].message.content
    try:
        reward = json.loads(content)
    except Exception:
        match = re.search(r"\{.*\}", content, re.DOTALL)
        if not match:
            return {"success": False, "error": "Model did not return JSON", "raw": content}
        reward = json.loads(match.group(0))

    image_url = generate_cover_image(reward)
    if image_url:
        reward["image_url"] = image_url
    reward["ocr_text"] = ocr_text
    return {
        "success": True,
        "ai_response": json.dumps(reward),
        "image_url": reward.get("image_url"),
        "ocr_text": ocr_text,
    }


@app.route("/api/process-image", methods=["POST"])
def process_image():
    try:
        image_data = (request.get_json() or {}).get("image_data", "")
        if not image_data:
            return jsonify({"success": False, "error": "No image data provided"}), 400
        text = extract_text_from_image(decode_base64_image(image_data))
        result = parse_reward(text)
        return jsonify(result), (200 if result.get("success") else 502)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/health")
def health_check():
    return jsonify({"status": "healthy", "service": "rexa-ocr"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
