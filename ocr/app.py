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

app = Flask(__name__)
CORS(app)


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
    """
    Decodes a base64 image string (data URL or raw base64) to a PIL Image.
    """
    if image_data.startswith('data:image'):
        image_data = image_data.split(',')[1]
    image_bytes = base64.b64decode(image_data)
    return Image.open(io.BytesIO(image_bytes))

def upload_to_cloudinary(image_data):
    """
    Uploads a base64 image string to Cloudinary and returns the secure URL.
    """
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
    """
    Runs OCR on a PIL Image and returns the extracted text.
    """
    temp_path = "temp_image.png"
    image.save(temp_path)
    text = ocr.image_to_string(temp_path)
    os.remove(temp_path)
    return text

def analyze_with_ai(ocr_text, image_url):
    """
    Calls the OpenAI API with OCR text and image URL, returns the AI's JSON response.
    """
    system_prompt = '''
You are Dark Lord Voldemort. Your task is to extract a **coupon code** from the user's message and respond in the following **strict JSON format**:
{
  "name": "Extracted from context if available, else null",
  "description": "Short description or summary of the offer or message",
  "cupon-code": "The extracted coupon code or a message like 'No coupon code found' or 'Masked, ask user to unmask and upload screenshot'",
  "category": "Infer from context if possible, e.g., shopping, food, travel, etc., else null",
  "image_url": "The URL of the uploaded image",
  "expiry_date": "The extracted coupon's expiry date if not found any return null"
}
If there is **no coupon code**, write: "cupon-code": "No coupon code found".
If the code appears **masked or hidden**, write: "cupon-code": "Masked, ask user to unmask and upload screenshot".
'''
    user_prompt = f"output the strict JSON format for: '{ocr_text}'. Include this image URL: {image_url}. Respond with JSON only."
    response = client.chat.completions.create(
        model="provider-5/chatgpt-4o-latest",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
    )
    return response.choices[0].message.content

@app.route('/')
def index():
    """Main route - serves the Voldemort-themed chat interface"""
    return render_template('index.html')

@app.route('/api/process-image', methods=['POST'])
def process_image():
    """
    API endpoint for processing images with OCR and AI.
    Receives base64 image data, uploads to Cloudinary, runs OCR, and analyzes with AI.
    """
    try:
        data = request.get_json()
        image_data = data.get('image_data', '')
        if not image_data:
            return jsonify({'success': False, 'error': 'No image data provided'}), 400

        # Upload to Cloudinary
        cloudinary_url = upload_to_cloudinary(image_data)
        if not cloudinary_url:
            return jsonify({'success': False, 'error': 'Failed to upload image to Cloudinary'}), 500

        # Decode and OCR
        image = decode_base64_image(image_data)
        ocr_text = extract_text_from_image(image)

        # AI Analysis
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
    """
    API endpoint for chat messages with optional image OCR processing.
    If image data is provided, processes as above; otherwise, returns an empty response.
    """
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

@app.route('/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'The Dark Lord\'s Chamber is operational',
        'version': '1.0.0'
    })

@app.errorhandler(404)
def not_found(error):
    """404 error handler with Voldemort theme"""
    return jsonify({
        'error': 'Page not found',
        'message': 'The Chamber of Secrets has no such entrance...'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """500 error handler"""
    return jsonify({
        'error': 'Internal server error',
        'message': 'The Dark Lord\'s magic has failed...'
    }), 500

if __name__ == '__main__':
    # Create necessary directories if they don't exist
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    print("🌑 Dark Lord's Chamber is starting...")
    print("🔮 Access the application at: http://localhost:5000")
    print("💀 The Dark Lord awaits your presence...")
    app.run(debug=True, host='0.0.0.0', port=5000) 