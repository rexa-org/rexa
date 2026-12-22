# Deployment

## Prerequisites

- Docker and Docker Compose, or Node.js 20+
- MongoDB (local or hosted)

## Environment

1. Copy `.env.example` (root) and `server/.env.example` / `client/.env.example`
2. Fill in production values (never commit real secrets)
3. Confirm `MONGODB_URI` and `JWT_SECRET`

## Docker

```bash
docker compose up --build -d
```

Health check: `GET /api/health`

Logs: `docker compose logs -f`

## Manual

```bash
cd server && npm ci && npm run build && npm start
cd client && npm ci && npm run build
```

Serve the client `dist/` via your static host; point `VITE_API_URL` at the API.
