# reXa

reXa lets people list a reward they will not use, then trade it, sell it, or redeem it.

## Live

| Service | URL |
| --- | --- |
| Web app | [https://rexa.sreecharandesu.in](https://rexa.sreecharandesu.in) |
| Vercel aliases | [https://rex-beige.vercel.app](https://rex-beige.vercel.app), [https://srees-rex.vercel.app](https://srees-rex.vercel.app) |
| API | [https://rex-api-two.vercel.app](https://rex-api-two.vercel.app) |
| API health | [https://rex-api-two.vercel.app/api/health](https://rex-api-two.vercel.app/api/health) |

The Vercel web aliases redirect to the custom domain. The production API is live; the marketplace is currently unseeded, and screenshot import needs a separately hosted OCR service.

## Android debug APK

A debug build is published as a GitHub prerelease: [debug-2026-12-25](https://github.com/rexa-org/rexa/releases/tag/debug-2026-12-25). Direct download: [rexa-debug-2026-12-25.apk](https://github.com/rexa-org/rexa/releases/download/debug-2026-12-25/rexa-debug-2026-12-25.apk). This is a debug APK, not a Play Store or release-signed build. It is 165 MB and is not committed to the repository.

## Run

Copy the `.env.example` files first.

```bash
npm install --prefix server && npm run dev --prefix server
npm install --prefix client && npm run dev --prefix client
```

The API needs MongoDB running as a replica set (Atlas works as is), because redemptions, exchanges and check-ins run in transactions. `npm test --prefix server` starts a throwaway one. `seedData.ts` deletes every collection and refuses to run against a remote database unless told to.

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
