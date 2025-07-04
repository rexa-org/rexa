from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import os
import pytesseract as ocr
from openai import OpenAI
import cloudinary
import cloudinary.uploader
import cloudinary.api
from PIL import Image
import base64
import io
import shutil
import requests
import json

app = Flask(__name__)
CORS(app)

# Dynamically find and set tesseract binary path
tesseract_path = shutil.which("tesseract")
if tesseract_path:
    ocr.pytesseract.tesseract_cmd = tesseract_path
else:
    print("⚠️ Warning: Tesseract not found in PATH. Make sure it's installed.")

# Cloudinary configuration
cloudinary.config(
    cloud_name=os.environ.get("CLOUD_NAME"),
    api_key=os.environ.get("CLOUDINARY_API_KEY"),
    api_secret=os.environ.get("CLOUDINARY_API_SECRET")
)

# OpenAI configuration
client = OpenAI(
    api_key=os.environ.get("OPENAI_API_KEY"),
    base_url=os.environ.get("OPENAI_BASE_URL"),
)

def decode_base64_image(image_data):
    if image_data.startswith('data:image'):
        image_data = image_data.split(',')[1]
    image_bytes = base64.b64decode(image_data)
    return Image.open(io.BytesIO(image_bytes))

def upload_to_cloudinary(image_data):
    try:
        if image_data.startswith('data:image'):
            image_data = image_data.split(',')[1]
        upload_result = cloudinary.uploader.upload(
            f"data:image/png;base64,{image_data}",
            folder="rewards_screenshots"
        )
        return upload_result['secure_url']
    except Exception as e:
        print(f"Cloudinary upload error: {str(e)}")
        return None

def extract_text_from_image(image):
    temp_path = "temp_image.png"
    image.save(temp_path)
    text = ocr.image_to_string(temp_path)
    os.remove(temp_path)
    return text

def analyze_with_ai(ocr_text, original_image_url):
    system_prompt = '''
You are Dark Lord Voldemort. Your task is to extract a **coupon code** from the user's message and respond in the following **strict JSON format**:
{
  "name": "Extracted from context if available, else put a name based on the context",
  "description": "Short description or summary of the offer or message",
  "cupon-code": "The extracted coupon code or a message like 'No coupon code found' or 'Masked, ask user to unmask and upload screenshot'",
  "category": "Infer from context if possible, e.g., shopping, food, travel, etc., else null",
  "image_url": "The URL of the uploaded image",
  "expiry_date": "The extracted coupon's expiry date if not found any return null"
}
If there is **no coupon code**, write: "cupon-code": "No coupon code found".
If the code appears **masked or hidden**, write: "cupon-code": "Masked, ask user to unmask and upload screenshot".
'''
    user_prompt = f"output the strict JSON format for: '{ocr_text}'. Include this image URL: {original_image_url}. Respond with JSON only."
    response = client.chat.completions.create(
        model="provider-1/gemma-2-27b-it",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
    )
    ai_json = response.choices[0].message.content
    try:
        ai_data = json.loads(ai_json)
    except Exception:
        # fallback: try to extract JSON from string
        import re
        match = re.search(r'\{.*\}', ai_json, re.DOTALL)
        if match:
            ai_data = json.loads(match.group(0))
        else:
            return ai_json  # fallback to raw string if not JSON

    # Now, generate an image using the description
    description = ai_data.get('description', None)
    if description:
        api_key = os.environ.get("OPENAI_API_KEY")
        if api_key:
            a4f_client = OpenAI(
                api_key=api_key,
                base_url=os.environ.get("OPENAI_BASE_URL"),
            )
            try:
                creative_suffix = "so generate an image of the offer"
                creative_prompt = f"{description}, {creative_suffix}"
                gen_response = a4f_client.images.generate(
                    model="provider-4/imagen-4",
                    prompt=creative_prompt,
                    n=1,
                    size="1024x1024"
                )
                gen_image_url = gen_response.data[0].url
                image_bytes = download_image_from_url(gen_image_url)
                image_base64 = base64.b64encode(image_bytes).decode('utf-8')
                cloudinary_url = upload_to_cloudinary(image_base64)
                if cloudinary_url:
                    ai_data['image_url'] = cloudinary_url
            except Exception as e:
                print(f"Image generation/upload failed: {e}")
                # fallback: keep original image_url
    return json.dumps(ai_data)

# Helper to download image from URL as bytes
def download_image_from_url(url):
    response = requests.get(url)
    response.raise_for_status()
    return response.content

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/process-image', methods=['POST'])
def process_image():
    try:
        data = request.get_json()
        image_data = data.get('image_data', '')
        if not image_data:
            return jsonify({'success': False, 'error': 'No image data provided'}), 400

        cloudinary_url = upload_to_cloudinary(image_data)
        if not cloudinary_url:
            return jsonify({'success': False, 'error': 'Failed to upload image to Cloudinary'}), 500

        image = decode_base64_image(image_data)
        ocr_text = extract_text_from_image(image)
        ai_response = analyze_with_ai(ocr_text, cloudinary_url)

        return jsonify({
            'success': True,
            'ocr_text': ocr_text,
            'ai_response': ai_response,
            'image_url': cloudinary_url
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        message = data.get('message', '')
        image_data = data.get('image_data', '')
        timestamp = data.get('timestamp')

        if image_data:
            cloudinary_url = upload_to_cloudinary(image_data)
            if not cloudinary_url:
                return jsonify({'success': False, 'error': 'Failed to upload image to Cloudinary'}), 500
            image = decode_base64_image(image_data)
            ocr_text = extract_text_from_image(image)
            ai_response = analyze_with_ai(ocr_text, cloudinary_url)
            return jsonify({
                'success': True,
                'response': ai_response,
                'ocr_text': ocr_text,
                'ai_analysis': ai_response,
                'image_url': cloudinary_url,
                'timestamp': timestamp
            })
        return jsonify({'success': True, 'response': '', 'timestamp': timestamp})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/generate-image', methods=['POST'])
def generate_image():
    try:
        data = request.get_json()
        prompt = data.get('prompt', '')
        if not prompt:
            return jsonify({'success': False, 'error': 'No prompt provided'}), 400

        # Use OpenAI-compatible API
        api_key = os.environ.get("OPENAI_API_KEY")
        if not api_key:
            return jsonify({'success': False, 'error': 'API key not set'}), 500
        client = OpenAI(
            api_key=api_key,
            base_url=os.environ.get("OPENAI_BASE_URL"),
        )
        response = client.images.generate(
            model="provider-4/imagen-4",
            prompt=prompt,
            n=1,
            size="1024x1024"
        )
        image_url = response.data[0].url

        # Download the generated image
        image_bytes = download_image_from_url(image_url)
        image_base64 = base64.b64encode(image_bytes).decode('utf-8')

        # Upload to Cloudinary
        cloudinary_url = upload_to_cloudinary(image_base64)
        if not cloudinary_url:
            return jsonify({'success': False, 'error': 'Failed to upload image to Cloudinary'}), 500

        return jsonify({'success': True, 'cloudinary_url': cloudinary_url, 'original_url': image_url})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'message': 'The Dark Lord\'s Chamber is operational',
        'version': '1.0.0'
    })

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'error': 'Page not found',
        'message': 'The Chamber of Secrets has no such entrance...'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'error': 'Internal server error',
        'message': 'The Dark Lord\'s magic has failed...'
    }), 500

if __name__ == '__main__':
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    print("🌑 Dark Lord's Chamber is starting...")
    print("🔮 Access the application at: http://localhost:5000")
    print("💀 The Dark Lord awaits your presence...")
    app.run(debug=True, host='0.0.0.0', port=5000)
