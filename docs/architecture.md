# Architecture

```
 Browser ── Clerk sign-in
    │
 ied-fe (React SPA, vite preview behind pm2)
    │  axios + Clerk bearer token   (src/api/interceptors/auth.ts)
    ▼
 ied-be (Express, pm2)  ── Clerk verify ── requireApiAuth
    │        │
    │        ├── Puppeteer ── PDF invoices (v2) & certificates
    │        ├── docxtemplater ── DOCX invoices (v1)
    │        └── cron 22:00 UTC ── mongodump ── S3   (BACKUP_TO_S3=true)
    ▼
 MongoDB  ◄── mongo-migrator (one-way migrations)

 ied-shared: Zod schemas + constants + invoice calculators, imported as TS
 source by FE, BE and migrator.
```

## Backend request flow

`ied-be/src/server.ts`:

1. `cors` — allowed origins are `FE_APP_URL` × each port in `FE_APP_ALLOWED_PORTS`
2. `clerkMiddleware`, `express.json({ limit: "1mb" })`
3. `requireApiAuth` — 401 without a Clerk user
4. Routers under `/api/*`
5. Per route: optional `createAuditMiddleware(Model)` → `validateRequestBody(Schema)` → handler → service
6. `zodErrorHandler` (ZodError → 400), then `errorWrapper` (rest → JSON)

Sentry's `expressIntegration` captures where the error is thrown, before
these handlers; its `shouldHandleError` in `src/instrument.ts` skips ZodErrors
and errors with a status below 500.

Error → status mapping: see "Rules" in `AGENTS.md`.

## Frontend structure

- `main.tsx`: ClerkProvider → BrowserRouter → LocalizationProvider → `App`
- `App.tsx`: QueryClient + routes. Everything is behind Clerk sign-in.
- Routes: `/pretrage` (firma search, home), `/firma/:id`, `/seminari`, `/seminar/:id`,
  `/racuni` (v1), `/racuni-v2` (flag), `/audit-log`
- Server state: TanStack Query. Client state: Zustand
  (`store/pretragaParameters.store.ts`, v1 `Racun/store`).

## Documents

| Output | Engine | Code |
|---|---|---|
| Invoice v1 (.docx) | docxtemplater | `services/docx.service.ts`, `templates/*.docx` |
| Invoice v2 (PDF) | Handlebars → Puppeteer | `templates/invoices/*.hbs`, `templates/invoiceRenderer.ts` |
| Certificates (PDF/zip) | HTML string replace → Puppeteer | `services/pdf.service.ts`, `templates/certificates/<brand>/` |

## Deployment

Manual GitHub Action `Deploy to VPS` (`.github/workflows/deploy.yaml`): SSH
to each server in the `VPS_TARGETS` repo variable, check out the ref, run
`scripts/deploy.sh`, pm2 restarts `BE` and `FE` (`ecosystem.config.js`).
Each server keeps its own gitignored `.env`. Releases (version + changelog)
are created by semantic-release on every push to `main`.

The database stores UTC. The backend runs in Belgrade time (`TZ` in the `start` and `dev`
scripts of `ied-be/package.json`), or a date picked at midnight prints one day early.

### Server setup (new server, or after changing nginx / `.env`)

- nginx: one HTTPS domain; `/api/` → `127.0.0.1:$BE_APP_PORT`, the rest →
  `127.0.0.1:4173` (FE preview). `VITE_BE_URL` = that same domain, so the
  browser makes no cross-origin calls.
- nginx adds no `Access-Control-*` headers; the BE `cors` allowlist
  (`FE_APP_URL` + `FE_APP_ALLOWED_PORTS`) owns them.
- Firewall: only 22, 80, 443 open; BE and FE ports unreachable from outside.

Check from your machine (`$DOMAIN`, `$SERVER_IP` of the server):

```sh
# unknown Origin gets no allow-origin header → prints nothing
curl -si -X OPTIONS "https://$DOMAIN/api/firma" \
  -H 'Origin: https://evil.example' -H 'Access-Control-Request-Method: GET' \
  | grep -i '^access-control-allow-origin'
# BE and FE ports closed → both fail to connect
curl -m 5 "http://$SERVER_IP:$BE_APP_PORT/api/firma"
curl -m 5 "http://$SERVER_IP:4173/"
```

On the server: `nginx -T | grep -i access-control` prints nothing.
