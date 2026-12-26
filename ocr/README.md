# ocr

Screenshot to reward service for reXa. It reads a coupon or reward screenshot with Tesseract, asks an OpenAI-compatible model to turn the text into a reward record (name, description, code, category, expiry), and can generate a cover image stored on Cloudinary.

The web app's create-reward page calls `POST /api/process-image` with `{ "image_data": "<base64 or data URL>" }` and the signed-in user's reXa token.

The service needs the API's `JWT_SECRET` and refuses every request without a valid token. It accepts PNG, JPEG and WebP up to 8 MB per request, allows 10 requests per user per 10 minutes in each worker (`OCR_RATE_LIMIT`), and allows browser calls only from `CORS_ORIGIN`. A code or expiry date the model returns is discarded unless it appears in the text read from the image.

**Privacy:** the text read from the screenshot, including any coupon code, is sent to the configured AI provider. Generated cover images are stored on Cloudinary.

## Run

```bash
cd ocr
pip install -r requirements.txt   # also needs the tesseract binary
export JWT_SECRET=... CORS_ORIGIN=http://localhost:5173
export OPENAI_API_KEY=... OPENAI_BASE_URL=...
export CLOUD_NAME=... CLOUDINARY_API_KEY=... CLOUDINARY_API_SECRET=...
gunicorn app:app
```

`nixpacks.toml` installs Python and Tesseract for Railway-style deploys. `GET /health` returns the service status. Tests: `python -m unittest`.

No public OCR deployment was found. The live web app is https://rexa.sreecharandesu.in and the live API is https://rex-api-two.vercel.app.

History: this started as a separate experiment repo (Dark-Lord-Chamber). Only the OCR service was kept.
