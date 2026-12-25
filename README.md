# reXa

reXa lets people list a reward they will not use, then trade it, sell it, or redeem it.

Live: [rexa.sreecharandesu.in](https://rexa.sreecharandesu.in)

## Run

Copy the `.env.example` files first.

```bash
npm install --prefix server && npm run dev --prefix server
npm install --prefix client && npm run dev --prefix client
```

Screenshot import needs the OCR service and `VITE_OCR_URL` in the client. Notes: [docs/TECHNICAL.md](docs/TECHNICAL.md).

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
