# Deployment

reXa has four deployable pieces. Only the web client is a natural fit for Vercel.

## Live URLs

| Service | URL |
| --- | --- |
| Web app | https://rexa.sreecharandesu.in |
| Web app on Vercel | https://rex-beige.vercel.app |
| Web app on Vercel | https://srees-rex.vercel.app |
| API | https://rex-api-two.vercel.app |
| OCR | No public deployment found |

GitHub production environments for this repo are `Production – rex` (client) and `Production – rex-api` (API). The Vercel web aliases redirect to the custom domain. The live client is built with `VITE_API_URL=https://rex-api-two.vercel.app/api`. The live API already uses MongoDB.

## Pull request previews

Ready previews for this pull request:

| Service | URL |
| --- | --- |
| Client preview | https://rex-git-cursor-vercel-web-apk-df24-sreecharan-desus-projects.vercel.app |
| Client deployment preview | https://rex-34ls4pqsr-sreecharan-desus-projects.vercel.app |
| API preview | https://rex-api-git-cursor-vercel-web-f6ee96-sreecharan-desus-projects.vercel.app |
| API deployment preview | https://rex-muwldetat-sreecharan-desus-projects.vercel.app |

Both `rex` and `rex-api` have Vercel Authentication enabled for production deployment URLs and all previews. Unsigned requests to these preview hosts redirect to Vercel SSO. Production custom domains and the production API alias stay public.

## Web client on Vercel

The live site is a Vite React app.

**Option A — repository root**

Import the GitHub repo. The root `vercel.json` installs `client/`, builds it, and serves `client/dist` with SPA rewrites.

**Option B — client directory**

Set the Vercel project Root Directory to `client`. `client/vercel.json` builds with `npm run build` and rewrites unknown paths to `index.html`.

### Client environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL, including `/api`. Leave empty on a static preview to run demo mode. |
| `VITE_DEMO_MODE` | Set `true` to force the in-browser demo even when an API URL is set. |
| `VITE_OCR_URL` | OCR host for screenshot import. Leave empty to list rewards with the manual form. |

Do not commit `.env` files or production secrets.

### Demo mode

If a production build has no `VITE_API_URL`, the client stores listings, accounts, and the waitlist in the browser. Demo accounts:

- `jane@rexa.com` / `password123`
- `admin@rexa.com` / `password123`

These credentials are for the local demo only. They are not production secrets.

## API

The Express API needs MongoDB, a JWT secret, and a long-lived Node process or a carefully configured serverless function. It runs on Vercel at `https://rex-api-two.vercel.app`. Health returns 200, and `GET /api/rewards` currently returns `[]`. Cold starts, MongoDB connections, and missing seed data still apply.

Required API variables:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Token signing secret |
| `JWT_EXPIRES_IN` | Optional token lifetime |
| `CORS_ORIGIN` | Extra allowed browser origins, comma-separated |
| `PORT` | Local listen port |

Health check: `GET /api/health`.

The production database behind the current API host returned no rewards and rejected the demo accounts during the last audit. Seed with `server/src/scripts/seedData.ts` only against a database you intend to reset.

Point the web client at the API with `VITE_API_URL=https://rex-api-two.vercel.app/api`.

## OCR

The OCR service is a Flask app that needs Tesseract, an OpenAI-compatible key, and optionally Cloudinary. It is not a good Vercel fit because of the native Tesseract binary and the length of image plus model work. No public OCR URL was found for this repo.

Host it on Railway, Render, Fly, or a VM using `ocr/nixpacks.toml` or:

```bash
cd ocr
pip install -r requirements.txt
gunicorn app:app
```

OCR variables: `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

Then set `VITE_OCR_URL` on the web client.

## Mobile

The paused Expo app lives in `mobile/mobile`. Android debug builds:

```bash
cd mobile/mobile
npm ci
npx expo prebuild --platform android
cd android
./gradlew assembleDebug
```

The APK is written to `mobile/mobile/android/app/build/outputs/apk/debug/app-debug.apk`. A local debug build succeeded and produced a 165 MB APK, which is too large to commit. Do not commit the generated `android/` directory or the APK.
