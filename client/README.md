# reXa web client

Vite, React, and TypeScript app for the reXa marketplace.

Live: [https://rexa.sreecharandesu.in](https://rexa.sreecharandesu.in). Vercel aliases: [https://rex-beige.vercel.app](https://rex-beige.vercel.app) and [https://srees-rex.vercel.app](https://srees-rex.vercel.app).

This pull request preview: [https://rex-git-cursor-vercel-web-apk-df24-sreecharan-desus-projects.vercel.app](https://rex-git-cursor-vercel-web-apk-df24-sreecharan-desus-projects.vercel.app). Deployment preview: [https://rex-dkuawq8mk-sreecharan-desus-projects.vercel.app](https://rex-dkuawq8mk-sreecharan-desus-projects.vercel.app). Both require Vercel Authentication.

## Run

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` when you need a live API or OCR host.

## Deploy

On Vercel, set the root directory to `client`, or deploy from the repository root using the root `vercel.json`. Unknown paths rewrite to `index.html`.

Leave `VITE_API_URL` empty for a static demo. Set it to `https://rex-api-two.vercel.app/api` to use the live API.
