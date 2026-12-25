# reXa

reXa lets people list a reward they will not use, then trade it, sell it, or redeem it.

## Live

These hosts belong to this repository. GitHub records production deploys as `Production – rex` for the web client and `Production – rex-api` for the API. The live client bundle calls the API below.

| Service | URL |
| --- | --- |
| Web app | https://rexa.sreecharandesu.in |
| Web app on Vercel | https://rex-beige.vercel.app |
| Web app on Vercel | https://srees-rex.vercel.app |
| API | https://rex-api-two.vercel.app |
| API health | https://rex-api-two.vercel.app/api/health |
| OCR | No public deployment found |

The two Vercel web hosts redirect to https://rexa.sreecharandesu.in. The live API currently returns an empty marketplace. Screenshot import needs a separately hosted OCR service.

## Run

Copy the `.env.example` files first.

```bash
npm install --prefix server && npm run dev --prefix server
npm install --prefix client && npm run dev --prefix client
```

If `VITE_API_URL` is unset in a production build, the web client runs in demo mode. Screenshot import needs the OCR service and `VITE_OCR_URL`. Deploy notes: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Technical notes: [docs/TECHNICAL.md](docs/TECHNICAL.md).

## Layout

```
client/    web app
server/    API
ocr/       screenshot reader
mobile/    paused mobile app
legacy/    first build
docs/      notes
```

## License

MIT, except `mobile/`, which is CC0-1.0.
