# reXa

[![CI](https://github.com/rexa-org/reXa/actions/workflows/ci.yml/badge.svg)](https://github.com/rexa-org/reXa/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](package.json)

reXa is a rewards and points platform where users earn credit, list rewards, and redeem or exchange them.

**Live:** [https://rexa.sreecharandesu.in](https://rexa.sreecharandesu.in)

![reXa marketplace](client/public/reXa.webp)

## Run locally

```bash
# API
cp server/.env.example server/.env
cd server && npm install && npm run dev

# Client (separate terminal)
cp client/.env.example client/.env
cd client && npm install && npm run dev
```

Optional Docker API + MongoDB: copy `.env.example` to `.env`, then `docker compose up --build`.

## Stack

- **Client:** React, Vite, TypeScript, Tailwind CSS
- **Server:** Node.js, Express, MongoDB (Mongoose)
- **Auth:** JWT + email OTP

## Tests

```bash
cd server && npm test
```

## Docs

Longer technical notes live in [`docs/`](docs/).

## License

MIT
