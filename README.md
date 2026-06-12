# World Cup 2026 Stars — Sentry Custom Spans & Breadcrumbs Demo

Interactive grid of World Cup 2026 star players that demonstrates **Sentry custom spans** (full-stack distributed traces) and **breadcrumbs** across two SDKs:

- **`client/`** — Vite + React + TypeScript with `@sentry/react`
- **`server/`** — Express (ESM) with `@sentry/node`, serving a curated 48-player dataset with simulated latency

> Player data is illustrative public info bundled as JSON — no external API or keys needed.

## Setup

```bash
npm run install:all          # installs root + server + client deps
cp server/.env.example server/.env        # paste SENTRY_DSN=...
cp client/.env.example client/.env.local  # paste VITE_SENTRY_DSN=...
npm run dev                  # server on :3001, client on :5173
```

The same DSN works for both sides, or use two Sentry projects. Without a DSN the app still runs — the SDKs just stay disabled.

## Architecture

```
Browser (React, @sentry/react)
  └─ fetch /api/players  ──(Vite proxy, sentry-trace + baggage headers)──▶
        Express :3001 (@sentry/node, init in instrument.mjs BEFORE express)
          └─ players.load → players.filter → players.sort   (custom spans)
```

The Vite dev proxy keeps API calls same-origin, so trace headers propagate with zero CORS config and the browser span and server spans land in **one trace**.

## Instrumentation Map

| User action | Custom span | Breadcrumb |
|---|---|---|
| Load grid / change filter | `ui.loadPlayers` (client) → `players.load/filter/sort` (server) | `ui.filter` with result count |
| Type in search (debounced 300ms) | same as above | `ui.search` with query |
| Click a player card | `ui.openPlayerDetail` (client) → `stats.compute` (server) | `ui.click` with player name |
| Change sort | `ui.loadPlayers` (client) → `players.sort` (server) | `ui.sort` |
| 💥 Break the app | — | full prior trail attached to the error |

Span sources: `server/lib/players-repository.mjs`, `client/src/lib/players-api-client.ts`.
Breadcrumb sources: `client/src/App.tsx`, server route/repository files.

## 2-Minute Demo Script

1. **Open the app** → Sentry *Performance*: a `pageload` transaction appears.
2. **Click a nation chip** (e.g. 🇫🇷 FRA) → open the newest trace: one waterfall holds `ui.loadPlayers` (browser) and `players.load → players.filter → players.sort` (server) with attributes like `filter.nation` and `players.count.after`.
3. **Click a player card** → trace shows `ui.openPlayerDetail` → `stats.compute` with `stats.goalsPerCap`.
4. **Search, filter, open 2–3 players, then press "💥 Break the app"** → Sentry *Issues*: two new issues (client + server). Open the breadcrumbs section — your exact click/search/filter history is listed in order. That's why breadcrumbs matter.

## API

| Endpoint | Description |
|---|---|
| `GET /api/players?nation=FRA&position=FW&q=mbappe&sort=goals` | Filtered, sorted list (diacritic-insensitive search) |
| `GET /api/players/:id` | Player detail + computed stats |
| `GET /api/players?fail=1` | Throws on purpose (server breadcrumb demo) |
| `GET /api/health` | Liveness check |

## Notes

- `tracesSampleRate: 1.0` on both sides — demo setting, lower it for real apps.
- Server Sentry init lives in `instrument.mjs`, loaded via `node --import` so it runs **before** Express — required for auto-instrumentation.
- Ad-blockers can block Sentry ingest; use a clean browser profile if events don't arrive.
