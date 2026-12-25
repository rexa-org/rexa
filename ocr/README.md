# ocr

Screenshot to reward service for reXa. It reads a coupon or reward screenshot with Tesseract, asks an OpenAI-compatible model to turn the text into a reward record (name, description, code, category, expiry), and can generate a cover image stored on Cloudinary.

The web app's create-reward page calls `POST /api/process-image` with `{ "image_data": "<base64 or data URL>" }`.

## Run

```bash
cd ocr
pip install -r requirements.txt   # also needs the tesseract binary
export OPENAI_API_KEY=... OPENAI_BASE_URL=...
export CLOUD_NAME=... CLOUDINARY_API_KEY=... CLOUDINARY_API_SECRET=...
gunicorn app:app
```

`nixpacks.toml` installs Python and Tesseract for Railway-style deploys. `GET /health` returns the service status.

No public OCR deployment was found. The live web app is https://rexa.sreecharandesu.in and the live API is https://rex-api-two.vercel.app.

History: this started as a separate experiment repo (Dark-Lord-Chamber). Only the OCR service was kept.
