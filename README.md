# reXa

Trade, resell or redeem the rewards you won't use. Swap coupons and reward points for something you want, sell them, or turn them into reX points.

Live: [rexa.sreecharandesu.in](https://rexa.sreecharandesu.in) · API: [rex-api-two.vercel.app](https://rex-api-two.vercel.app)

## Layout

| Path | What's in it |
|---|---|
| [`client/`](client) | React + Vite web app (deployed on Vercel) |
| [`server/`](server) | Express + MongoDB API (deployed on Vercel) |
| [`ocr/`](ocr) | Flask + Tesseract service that turns reward screenshots into listings |
| [`mobile/`](mobile) | Expo app and FastAPI backend for the mobile version (paused) |
| [`legacy/`](legacy) | The first reXa build, kept for reference |
| [`docs/`](docs) | Technical documentation and deployment notes |

## Run locally

```bash
npm install --prefix server && npm run dev --prefix server
npm install --prefix client && npm run dev --prefix client
```

Copy `.env.example` files where present. See [docs/TECHNICAL.md](docs/TECHNICAL.md) for the data model and flows, and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for deploys.

Every former reXa repository now lives here with its history: `reXa` → `legacy/`, `rexa-android` → `mobile/`, the OCR experiment → `ocr/`.

## License

MIT, except `mobile/` (CC0-1.0). See each folder's LICENSE.
