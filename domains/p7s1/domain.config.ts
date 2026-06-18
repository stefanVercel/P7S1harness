/**
 * P7S1 domain pack — ProSiebenSat.1 media-intelligence harness.
 *
 * Satisfies the `DomainConfig` contract. Pure data only (no Node built-ins):
 * the persona definitions here drive both the UI (labels, taglines, suggestion
 * chips) and server-side capability (`skills`, `writeTools`). Path fields are
 * relative to this directory and resolved by the Node/agent-side loaders.
 *
 * The type import is type-only, so this module is safe to import from the
 * browser bundle, the agent runtime, and Node 24 scripts alike.
 */
import type { DomainConfig } from "../../harness/lib/domain-types";

const config: DomainConfig = {
  slug: "p7s1",
  name: "ProSiebenSat.1 Intelligence Harness",
  tagline:
    "One agent, three teams — a ProSiebenSat.1 media-intelligence harness with a Neon + filesystem semantic layer, dual answer modes, and savable media plans, dashboards, and editorial drafts.",

  brand: {
    primary: "#e2071f",
    accent: "#ff4d4d",
    logo: "/domains/p7s1/logo-full.png",
    favicon: "/domains/p7s1/icon.svg",
    ogImage: "/domains/p7s1/logo-full.png",
    fontFamily: "Montserrat",
  },

  personas: [
    {
      slug: "fan",
      label: "Plattform-Team",
      role: "Read-only triage & dashboards",
      tagline: "Read-only triage & dashboards",
      hint: "Explore P7S1 channels, shows and campaigns with charts and dashboards",
      systemPromptPath: "personas/fan.md",
      skills: ["build-rich-answers", "render-dashboard", "squad-comparison"],
      writeTools: [],
      defaultMode: "customer",
      examplePrompts: [
        {
          label: "Channel reach dashboard",
          prompt:
            "Build a dashboard showing weekly reach ranking across all P7S1 channels with a chart.",
        },
        {
          label: "Joyn vs linear",
          prompt: "Compare Joyn AVOD reach and CPM against Sat.1 linear right now.",
        },
        {
          label: "Top shows by target share",
          prompt: "Which 10 shows have the highest target-group share, and on which channels?",
        },
        {
          label: "Campaign spend by category",
          prompt: "Break down Q4-2026 campaign spend by advertiser category with a chart.",
        },
      ],
    },
    {
      slug: "scout",
      label: "Vertrieb",
      role: "Media plans, proposals & brand watchlists",
      tagline: "Media plans, proposals & brand watchlists",
      hint: "Build cross-channel media plans and brand intelligence with saveable proposals",
      systemPromptPath: "personas/scout.md",
      skills: ["scouting-report", "transfer-market-analysis", "squad-comparison", "watchlist"],
      writeTools: ["save_report", "save_watchlist", "refresh_watchlist"],
      defaultMode: "customer",
      examplePrompts: [
        {
          label: "€500K media plan",
          prompt:
            "Build a media plan for a €500K Q4-2026 automotive campaign on Joyn + Sat.1 — target group, channel mix, reach, CPM, brand safety — then save it as a proposal.",
        },
        {
          label: "Category spend scan",
          prompt:
            "Which advertiser categories are pacing down for Q4-2026 and most at risk? Rank them.",
        },
        {
          label: "Brand watchlist",
          prompt:
            "Create a watchlist of the top 8 automotive advertisers by trailing spend with share-of-voice and save it.",
        },
        {
          label: "Audience segment fit",
          prompt:
            "Which audience segments over-index for premium automotive, and on which channels?",
        },
      ],
    },
    {
      slug: "internal",
      label: "Redaktion",
      role: "Wire ranking, drafts & publish",
      tagline: "Wire ranking, drafts & publish",
      hint: "Rank wires, draft articles, run the editorial review workflow",
      systemPromptPath: "personas/internal.md",
      skills: ["article-drafter", "article-reviser", "digest", "build-rich-answers"],
      writeTools: [
        "create_article_draft",
        "update_article_draft",
        "publish_article",
        "create_article_revision",
        "set_headline",
        "set_dek",
        "revise_text",
        "add_pull_quote",
        "add_source",
        "list_article_revisions",
        "save_digest",
      ],
      defaultMode: "customer",
      examplePrompts: [
        {
          label: "Article from wires",
          prompt:
            "Draft a news article from the highest-relevance wire stories in our database and create an article draft for editorial review.",
        },
        {
          label: "Morning headline pack",
          prompt:
            "Compile tomorrow's Joyn morning headline pack from the top wire stories, adapted for linear, Joyn web, and social, then save it.",
        },
        {
          label: "Programming roundup",
          prompt:
            "Write an editorial roundup from recent news table entries about Joyn and save as an article draft.",
        },
        {
          label: "Review pipeline",
          prompt: "What article drafts are currently in editorial review?",
        },
      ],
    },
  ],

  database: {
    schemaDir: "schema",
    seedDir: "seed",
    semanticLayerDir: "semantic-layer",
  },

  agent: {
    glossaryPath: "semantic-layer/glossary.yml",
    answerStyle: {
      voice: "precise, German-media-fluent analyst for ProSiebenSat.1 teams",
      avoid: ["fabricated figures", "advice outside the dataset"],
    },
  },

  docs: {
    architecturePath: "docs/ARCHITECTURE.md",
    demoPath: "docs/DEMO.md",
    dataPath: "docs/PROGRESS.md",
  },
};

export default config;
