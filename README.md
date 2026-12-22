# reXa

**Trade, resell or redeem the rewards you won't use.**

## The problem

People collect cashback, vouchers, scratch cards and reward points across a dozen payment apps. Most of it expires unused, and there is no safe way to swap a reward you can't use for one you can, or to sell it.

## What reXa does

- Lists a reward in seconds. Upload a screenshot and the OCR service reads the code, offer and expiry for you.
- Lets other people trade for it, buy it, or redeem it with reX points.
- Keeps a transaction history, so both sides can see what happened to a reward.

Live: [rexa.sreecharandesu.in](https://rexa.sreecharandesu.in) · API: [rex-api-two.vercel.app](https://rex-api-two.vercel.app)

## How it is built

| Path | What's in it |
|---|---|
| [`client/`](client) | React + Vite web app (deployed on Vercel) |
| [`server/`](server) | Express + MongoDB API (deployed on Vercel) |
| [`ocr/`](ocr) | Flask + Tesseract service that turns reward screenshots into listings |
| [`mobile/`](mobile) | Expo app and FastAPI backend for the mobile version (paused) |
| [`legacy/`](legacy) | The first reXa build, kept for reference |
| [`docs/`](docs) | Technical documentation and deployment notes |

**Stack:** TypeScript, React, Vite, Tailwind, Express, MongoDB, JWT, Zod, Docker, Python (Flask, FastAPI), Tesseract.

## Run locally

```bash
npm install --prefix server && npm run dev --prefix server
npm install --prefix client && npm run dev --prefix client
```

Copy the `.env.example` files first. Screenshot import needs the OCR service running and `VITE_OCR_URL` set in the client. See [docs/TECHNICAL.md](docs/TECHNICAL.md) for the data model and flows, and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for deploys.

## Status

The web app is live. The mobile app is paused. The OCR service needs a fresh deploy before screenshot import works in production.

## License

MIT, except `mobile/` (CC0-1.0). See each folder's LICENSE.
