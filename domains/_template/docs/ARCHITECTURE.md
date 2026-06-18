# Architecture — New Domain

Describe how this domain's data is modeled, where it comes from, and how the
agent answers questions over it. This file is surfaced through
`docs.architecturePath` in `domain.config.ts`.

## Data model

- `items` — example table (replace with real tables).

## Semantic layer

The `semantic-layer/` YAML maps business terms to the schema above and is synced
into the agent sandbox so the agent can translate questions into SQL.
