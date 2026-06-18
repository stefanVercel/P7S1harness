# ProSieben Sat.1 Media Research Agent 📺

A **ProSieben Sat.1 media intelligence research agent** built on Vercel's [**Eve**](https://beta.eve.dev) framework —
the production-grade demo for media analytics and campaign optimization.

Ask it anything about ProSieben Sat.1 channels, shows, audiences, advertiser campaigns, reach metrics, CPM rates, and media planning. It answers
like a polished media-analytics product in **Customer mode**, and shows how it got the answer (semantic
layer + SQL + Vercel infra) in **Demo mode**.

```
"What's the reach and share for Sat.1 primetime shows this week?"
"Compare audience demographics across ProSieben vs Kabel Eins."
"Which campaigns have the highest CPM and ROI?"
"Build a dashboard showing channel reach rankings with KPI cards."
```

## What's inside

| Layer | What it is |
| --- | --- |
| **Eve agent** (`agent/`) | Filesystem-first agent with `query_database`, `create_chart`, and `finalize_answer` tools. |
| **Semantic model** (`agent/sandbox/workspace/semantic-layer/`) | Definitions only — catalog, metrics, glossary, entities, guides. No row data in the repo. |
| **Neon Postgres** (`supabase/migrations/`) | Single source of truth for all media rows (channels, shows, audiences, campaigns). |
| **AI Elements chat UI** | Multi-chat sidebar, streamed reasoning, rich charts/tables/cards, demo insight panel. |
| **WhatsApp channel** (`agent/channels/twilio.ts`) | Same agent over WhatsApp (Twilio). |

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Data architecture

**The repo holds semantic definitions only.** All channel/show/audience/campaign rows live in Neon Postgres.

```bash
# Load schema + data into database (idempotent)
pnpm db:ingest

# Profile DB and regenerate semantic model files
pnpm semantic:build
```

Curated demo dataset: real ProSieben Sat.1 channel identities, realistic show lineups, synthesized audience data and campaign metrics. 
See [`docs/DATA.md`](docs/DATA.md) for more details.

## Run locally

Requires **Node 24+** and **pnpm**.

```bash
pnpm install
pnpm db:ingest          # requires DATABASE_URL
pnpm semantic:build     # regenerates semantic-layer YAML from DB
pnpm dev                # http://localhost:3000
```

```bash
pnpm eve:info
pnpm eve:build
pnpm build
pnpm typecheck
```

Set `DATABASE_URL` (Neon) and `AI_GATEWAY_API_KEY` — see `.env.example`.

## Deploy

```bash
vercel deploy --prod
```

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system overview
- [`docs/DEMO.md`](docs/DEMO.md) — run-of-show and talking points
