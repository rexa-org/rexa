# Contributing

1. Copy the `.env.example` files to `.env` and fill in your own values. Never commit `.env` files.
2. Make a focused change on a branch and open a pull request against `main`.
3. Run the checks for the part you touched.

| Part | Checks |
| --- | --- |
| `server/` | `npm ci && npm run build && npm test` |
| `ocr/` | `pip install -r requirements.txt && python -m unittest` |
| `client/` | `npm ci && npm run build` (and `npm run lint`) |
| `mobile/mobile/` | `npm ci && npm run lint && npm run typecheck` |
| `mobile/backend/` | `pip install -r requirements.txt && python -m compileall -q app alembic2` |

Add a test for any bug you fix. Report vulnerabilities as described in [SECURITY.md](SECURITY.md).
