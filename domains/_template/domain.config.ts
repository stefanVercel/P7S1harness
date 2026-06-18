/**
 * DOMAIN TEMPLATE — copy this directory to `domains/<your-slug>/` (or run
 * `pnpm domain:new <your-slug>`) and fill in the blanks.
 *
 * This file is the ONLY required entry point of a domain pack: it satisfies the
 * `DomainConfig` contract and points at the sibling content (schema, seed,
 * semantic-layer, persona prompts, docs, brand assets). The invariant harness
 * (`harness/`, `app/`, `agent/`, root `lib/` and `scripts/`) reads everything
 * through this object and never hard-codes a domain.
 *
 * Keep this module pure data — the only import is a type-only import, so it is
 * safe to load from the browser bundle, the agent runtime, and Node scripts.
 *
 * `_template` is intentionally a VALID, minimal domain so `pnpm domain:validate
 * _template` passes out of the box. Replace the placeholder copy as you go.
 */
import type { DomainConfig } from "../../harness/lib/domain-types";

const config: DomainConfig = {
  // Lowercase, matches this directory name. Used as the runtime domain key.
  slug: "_template",
  name: "New Domain",
  tagline: "One-line description of what this harness does and for whom.",

  // Brand assets live in `public/domains/<slug>/`. Keep to 3–5 colors total.
  brand: {
    primary: "#2563eb",
    accent: "#60a5fa",
    logo: "/domains/_template/logo-full.png",
    favicon: "/domains/_template/icon.svg",
    ogImage: "/domains/_template/logo-full.png",
    fontFamily: "Geist",
  },

  // One entry per audience. `slug` is the runtime key; `skills`/`writeTools`
  // are load-bearing — they gate which agent capabilities the persona gets.
  // Start with one read-only persona and add write-capable ones as needed.
  personas: [
    {
      slug: "viewer",
      label: "Viewer",
      role: "Read-only exploration & dashboards",
      tagline: "Read-only exploration & dashboards",
      hint: "Explore the dataset with charts and dashboards.",
      systemPromptPath: "personas/viewer.md",
      skills: ["build-rich-answers"],
      writeTools: [],
      defaultMode: "customer",
      examplePrompts: [
        {
          label: "Overview dashboard",
          prompt: "Build a dashboard summarizing the most important metrics in the dataset.",
        },
      ],
    },
  ],

  // Paths are relative to this domain directory.
  database: {
    schemaDir: "schema", // ordered *.sql migrations
    seedDir: "seed", // index.mjs exports `async function seed(sql)`
    semanticLayerDir: "semantic-layer", // YAML synced into the agent sandbox
  },

  agent: {
    glossaryPath: "semantic-layer/glossary.yml",
    answerStyle: {
      voice: "precise, domain-fluent analyst",
      avoid: ["fabricated figures", "advice outside the dataset"],
    },
  },

  docs: {
    architecturePath: "docs/ARCHITECTURE.md",
    demoPath: "docs/DEMO.md",
    dataPath: "docs/DATA.md",
  },

  // Optional: per-domain scripts, run via `pnpm domain:run <name>`.
  // scripts: { scrape: "node scrape.mjs" },
};

export default config;
