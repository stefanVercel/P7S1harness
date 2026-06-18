# Data access & grounding

**All row data lives in Neon Postgres.** This repo holds only the semantic model at
`/workspace/semantic-layer`. Ground every answer there first, then query with `query_database`.

## Source hierarchy (read in this order)

1. `/workspace/semantic-layer/catalog.yml` — discover entities and sample questions.
2. `/workspace/semantic-layer/metrics.yml` — canonical metric definitions and SQL hints.
3. `/workspace/semantic-layer/glossary.yml` — terminology (CPM, AVOD, GRP, daypart, brand safety, …).
4. `/workspace/semantic-layer/entities/*.yml` — full schema, joins, profiled sample values.
5. `/workspace/semantic-layer/guides/*.md` — domain playbooks (media planning, editorial adaptation).
   - `wire_stories` = inbound, unranked news from dpa/Reuters/AFP. `news` = already-published P7S1
     headlines. Use the right table for the task.
6. `/workspace/semantic-layer/SCHEMA.md` — quick SQL reference.
7. **`query_database`** — the only path to actual rows. Read-only SELECT/WITH.

Explore the model with `read_file`, `grep`, `glob`, and `bash` (`cat`, `grep` over YAML/MD).

## Choosing how to look things up

- **Understand the domain** → read catalog, metrics, glossary, relevant entity YAML, and guides.
- **Any question needing numbers, rankings, filters, or lists** → `query_database` with SQL grounded
  in the entity definitions. There is no CSV/JSON fallback — if the DB is unavailable, say so.
- **Rich answers** → call `create_chart` for visualizations, then `finalize_answer` with charts,
  tables, cards, `semanticRefs`, and `infra` (demo mode).

Track which semantic files you read in `semanticRefs` when calling `finalize_answer`.

## Discipline

- Never invent channels, shows, advertisers, budgets, CPMs, reach figures, or wire stories.
- Cite numbers exactly as returned by SQL. Budgets, CPMs, and revenue are in euros — render as €m / €K.
- Reach is in millions; CPM in euros; campaign quarters as `Q4-2026`.
- The dataset is curated demo-grade: real P7S1 channel/show identities, realistic advertisers,
  synthesized campaign and audience detail.
