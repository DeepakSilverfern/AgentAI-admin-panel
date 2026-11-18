# admin-panel

Part of the Resident Services AI Platform. See CLAUDE.md for structure and rules.

## Run locally

1. A running resident-backend (see its README) with the seed loaded.
2. `cp .env.example .env.local` and set `API_URL` / `SOCKET_URL` (default `http://localhost:3000`).
3. `pnpm install`
4. `pnpm api:sync` downloads `/v1/openapi.json` and `/v1/events.md` into `docs/api-contract/` and regenerates `src/lib/api/schema.d.ts`. Re-run whenever the backend announces a contract change.
5. `pnpm dev` serves the app at http://localhost:3001. Component demo (dev only): http://localhost:3001/dev/components

Sign in with an admin-panel role (`admin@marinacrest.test`, `karan@marinacrest.test` from the seed). Resident and front-line staff accounts are refused.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm test` | Vitest + Testing Library unit tests |
| `pnpm test:e2e` | Playwright. Needs the backend running with the seed (three properties for the admin) and `API_RATE_LIMIT_PER_MINUTE=1000` in its `.env`, and `E2E_PASSWORD` set to the backend `SEED_PASSWORD`. `tests/policies.spec.ts` also needs the backend job worker (`pnpm dev:worker`) and Ollama, and publishes new versions of Pet policy and Parking rules |
| `pnpm typecheck` / `pnpm lint` / `pnpm build` | Checks |

## How auth works

- `POST /api/auth/login` calls `POST /v1/auth/login`, then `GET /v1/me`. Accounts without an admin-panel role are refused and their new session is revoked.
- Tokens live only in httpOnly cookies (`rs_admin_access`, and `rs_admin_refresh` scoped to `/api/auth`).
- The browser calls the backend through the same-origin proxy `/api/v1/*`, which adds the bearer token. `src/lib/api/client.ts` refreshes once on 401 and retries.
- Socket.IO gets a short-lived token from `/api/auth/socket-token` on every (re)connect.
- Screen visibility per role (`src/lib/auth.ts`) mirrors the backend `permissionService`; the backend still enforces every call.

## Properties

- `GET /v1/me` returns the signed-in `propertyName` and every property the user can sign in to, with roles. The switcher offers those where the user has an admin-panel role.
- Switching calls `POST /api/auth/switch-property`, which checks the role at the target property, then `POST /v1/auth/switch-property` (no password; the old refresh token is revoked). The query cache is cleared and the socket reconnects to the new property's rooms.
- Accounts with several properties choose one at sign-in (the backend lists them in the `PROPERTY_REQUIRED` error once the password is verified).

## Follow-ups (resident-backend)

- Rate limiting is per IP (120 requests/min) and the backend doesn't set `trust proxy`, so every admin user behind this app's proxy (and behind nginx) shares one bucket. Needs `trust proxy` for the known proxies plus per-user limits.
