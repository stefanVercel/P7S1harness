# Data — New Domain

Document where the data comes from and how it is generated. Surfaced through
`docs.dataPath`.

- **Schema:** `schema/*.sql` (run in lexical order).
- **Seed:** `seed/index.mjs` generates synthetic rows.
- Run `pnpm domain:ingest` to apply the schema and seed the active domain.
