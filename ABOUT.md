# reXa

Most people collect reward points and coupons they never use. reXa lets you swap them for something you want, sell them, or turn them into reX points to spend on other rewards.

Live: [rexa.sreecharandesu.in](https://rexa.sreecharandesu.in) · API: [rex-api-two.vercel.app](https://rex-api-two.vercel.app)

| Folder | What's in it |
|---|---|
| `client/` + `server/` | The live app: React client and Express API for listings, points, redemption, requests and transaction history |
| `ocr/` | Screenshot to reward extraction with Tesseract and an LLM |
| `mobile/` | Expo app and FastAPI backend (paused) |
| `legacy/` | Earlier version of the platform |

**Stack:** TypeScript, React + Vite, Tailwind, Express, MongoDB (Mongoose), JWT, Zod, Docker, Python (Flask, FastAPI), Tesseract.

**Status:** Web app live. Android app paused. OCR service needs a new deploy.
