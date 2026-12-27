# reX (Reward Exchange)

Mobile-first app for collecting digital rewards (cashback, vouchers, scratch cards) from payment apps, then listing or redeeming them through a shared marketplace.

This repository contains:

- `mobile/` — Expo (React Native) client
- `backend/` — FastAPI API and PostgreSQL models

## Stack

| Layer | Tech |
| --- | --- |
| Mobile | Expo 53, React Native, TypeScript, Expo Router |
| Native hooks | Android accessibility / SMS / notification stubs under `mobile/native/` |
| API | FastAPI, SQLAlchemy, Alembic, Pydantic |
| Auth | JWT access tokens |
| Payments | Razorpay (optional Stripe dependency present) |
| Storage | Optional S3 via boto3 |

## App preview

App icon assets live under `mobile/assets/images/` (icon, adaptive icon, splash). There are no product screenshots in the repo yet.

<p align="center">
  <img src="mobile/assets/images/icon.png" alt="reX app icon" width="120" />
</p>

## Project structure

```
.
├── backend/
│   ├── app/
│   │   ├── routes/          # auth, wallet, marketplace, payments, admin, …
│   │   ├── services/
│   │   ├── utils/
│   │   ├── config.py
│   │   ├── models.py
│   │   └── main.py
│   ├── alembic2/            # migrations
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
└── mobile/
    ├── app/                 # Expo Router screens (auth + tabs)
    ├── components/
    ├── constants/
    ├── native/              # native module stubs
    └── package.json
```

## Prerequisites

- Node.js 22.13+
- Python 3.10+
- PostgreSQL (local or hosted)
- Optional: Docker for the API image

## Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env — at minimum DATABASE_URL, JWT_SECRET, and SECRET_KEY
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Health check: `http://localhost:8000/health`  
Interactive docs: `http://localhost:8000/docs`

Docker:

```bash
cd backend
docker build -t rex-backend .
docker run --env-file .env -p 8000:8000 rex-backend
```

### Mobile

```bash
cd mobile
npm install
npm start
# Then press a / i, or scan the QR code with Expo Go
```

Android debug APK:

```bash
cd mobile
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. A local `assembleDebug` succeeded and produced a 165 MB debug APK. That binary is too large to commit.

Point the client at your API URL where the app reads its backend base URL (update as needed for your local setup).

## Environment variables

Copy `backend/.env.example` → `backend/.env`. Required fields:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Signs auth tokens |
| `SECRET_KEY` | App/session secret |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Payments (optional) |
| `S3_BUCKET` / `S3_KEY` / `S3_SECRET` | File storage (optional) |

Never commit a real `.env`. Example templates are safe placeholders only.

## Scripts

**Mobile** (`cd mobile`):

```bash
npm run lint
npm run typecheck
npm test
```

**Backend** (`cd backend`):

```bash
python -m compileall app
# with a configured .env:
# pytest   # if/when tests are added
```

## License

This project is released under [CC0 1.0 Universal](LICENSE) (public domain dedication).
