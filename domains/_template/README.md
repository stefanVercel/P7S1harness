# Domain template

Copy this directory to `domains/<your-slug>/` (or run `pnpm domain:new <slug>`),
then edit `domain.config.ts` and the files it points at.

## Layout

```
domains/<slug>/
  domain.config.ts        # THE entry point — satisfies the DomainConfig contract
  schema/                 # ordered *.sql migrations
  seed/index.mjs          # exports `async function seed(sql)` synthetic seed
  semantic-layer/         # YAML synced into the agent sandbox
    glossary.yml
    tables/*.yml
  personas/<persona>.md   # one system-prompt file per persona
  docs/                   # ARCHITECTURE.md, DEMO.md, DATA.md
```

Brand assets (logo, favicon, OG image) go in `public/domains/<slug>/`.

## Workflow

```bash
pnpm domain:new <slug>        # scaffold from this template
pnpm domain:use <slug>        # make it the active domain
pnpm domain:validate <slug>   # check the config + referenced files
pnpm domain:ingest            # apply schema + seed the active domain
pnpm dev                      # run the app against the active domain
```
