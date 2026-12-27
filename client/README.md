# reXa web client

Vite, React, and TypeScript app for the reXa marketplace.

## Run

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` when you need a live API or OCR host.

## Deploy

On Vercel, set the root directory to `client`, or deploy from the repository root using the root `vercel.json`. Unknown paths rewrite to `index.html`.

Leave `VITE_API_URL` empty for a static demo. Set it to your API origin plus `/api` to use a real API.
