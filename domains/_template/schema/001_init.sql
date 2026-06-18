-- Domain schema migration 001.
--
-- Files in this directory run in lexical order against the domain's Neon/
-- Postgres database (via `pnpm domain:ingest`, which runs each migration then
-- the seed module). Keep them idempotent (IF NOT EXISTS) so re-runs are safe.

create table if not exists items (
  id          bigint generated always as identity primary key,
  name        text not null,
  category    text,
  value       numeric,
  created_at  timestamptz not null default now()
);

create index if not exists items_category_idx on items (category);
