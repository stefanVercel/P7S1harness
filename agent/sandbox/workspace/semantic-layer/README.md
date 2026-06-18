# ProSiebenSat.1 Media Semantic Layer (2026)

**This directory contains definitions only — no row data.** All rows live in Neon Postgres.
The agent grounds here first, then queries the database with `query_database`.

## Source hierarchy (read in this order)

1. `catalog.yml` — discover entities and sample questions
2. `metrics.yml` — canonical metric definitions and SQL hints
3. `glossary.yml` — terminology (reach, share, CPM, demo, GRP, …)
4. `entities/*.yml` — full schema, joins, profiled sample values
5. `guides/*.md` — domain playbooks
6. `SCHEMA.md` — quick SQL reference
7. **`query_database`** — read-only SQL against Neon (the only data path for rows)

## Layout

| Path | Purpose |
| --- | --- |
| `catalog.yml` | Entity inventory |
| `metrics.yml` | KPI definitions |
| `glossary.yml` | Terms |
| `entities/` | Per-table schema + profiles |
| `guides/` | Domain guides |
| `SCHEMA.md` | SQL quick reference |

## How to explore (sandbox)

```bash
cat /workspace/semantic-layer/catalog.yml
grep -i "cpm" /workspace/semantic-layer/glossary.yml
cat /workspace/semantic-layer/entities/shows.yml
```

Then run SQL via `query_database`. Never invent numbers — if the DB is unavailable, say so.

> Dataset: 6 channels (Sat.1, ProSieben, Kabel Eins, sixx, ProSieben Maxx, Joyn), ~51 shows,
> 18 advertisers, ~39 campaigns, 7 audience segments, ~28 wire stories and news items in Neon.
> Channel identities are real P7S1 properties; all reach / share / CPM / budget figures are
> synthesized for demo purposes.
