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

## Pull request previews

These Ready previews belong to this pull request. Both projects use Vercel Authentication on production deployment URLs and on every preview, so an unsigned visit is sent to Vercel SSO.

| Service | URL |
| --- | --- |
| Client preview | https://rex-git-cursor-vercel-web-apk-df24-sreecharan-desus-projects.vercel.app |
| Client deployment preview | https://rex-34ls4pqsr-sreecharan-desus-projects.vercel.app |
| API preview | https://rex-api-git-cursor-vercel-web-f6ee96-sreecharan-desus-projects.vercel.app |
| API deployment preview | https://rex-muwldetat-sreecharan-desus-projects.vercel.app |

The branch hosts follow the latest Ready preview on `cursor/vercel-web-apk-df24`. The hashed hosts are the Ready deployments verified for this pull request. Production stays public at the hosts in the Live table. The live API already uses MongoDB.

## Android debug APK

A debug build is published as a GitHub prerelease: [debug-2026-12-25](https://github.com/rexa-org/rexa/releases/tag/debug-2026-12-25). Direct download: [rexa-debug-2026-12-25.apk](https://github.com/rexa-org/rexa/releases/download/debug-2026-12-25/rexa-debug-2026-12-25.apk). This is a debug APK, not a Play Store or release-signed build. It is 165 MB and is not committed to the repository.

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
