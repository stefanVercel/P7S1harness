/**
 * Single source of truth for the three product personas (Fan / Scout /
 * Internal). Each definition drives UI copy (label, tagline, suggestion chips)
 * AND server-side capability: `skills` selects which agent instruction set
 * loads, and `writeTools` is the allowlist enforced at runtime in the dynamic
 * tool resolvers (see `agent/lib/persona-context.ts`). Adding a write tool to a
 * persona therefore means listing it here — the gate reads this list, not the
 * instructions prose.
 */
export type PersonaId = "fan" | "scout" | "internal";

export type PersonaDefinition = {
  readonly id: PersonaId;
  readonly label: string;
  readonly tagline: string;
  readonly hint: string;
  readonly skills: readonly string[];
  readonly writeTools: readonly string[];
  readonly suggestions: readonly { readonly label: string; readonly prompt: string }[];
};

export const PERSONAS: Record<PersonaId, PersonaDefinition> = {
  fan: {
    id: "fan",
    label: "Plattform-Team",
    tagline: "Read-only triage & dashboards",
    hint: "Explore P7S1 channels, shows and campaigns with charts and dashboards",
    skills: ["build-rich-answers", "render-dashboard", "squad-comparison"],
    writeTools: [],
    suggestions: [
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
  scout: {
    id: "scout",
    label: "Vertrieb",
    tagline: "Media plans, proposals & brand watchlists",
    hint: "Build cross-channel media plans and brand intelligence with saveable proposals",
    skills: ["scouting-report", "transfer-market-analysis", "squad-comparison", "watchlist"],
    writeTools: ["save_report", "save_watchlist", "refresh_watchlist"],
    suggestions: [
      {
        label: "€500K media plan",
        prompt:
          "Build a media plan for a €500K Q4-2026 automotive campaign on Joyn + Sat.1 — target group, channel mix, reach, CPM, brand safety — then save it as a proposal.",
      },
      {
        label: "Category spend scan",
        prompt: "Which advertiser categories are pacing down for Q4-2026 and most at risk? Rank them.",
      },
      {
        label: "Brand watchlist",
        prompt:
          "Create a watchlist of the top 8 automotive advertisers by trailing spend with share-of-voice and save it.",
      },
      {
        label: "Audience segment fit",
        prompt: "Which audience segments over-index for premium automotive, and on which channels?",
      },
    ],
  },
  internal: {
    id: "internal",
    label: "Redaktion",
    tagline: "Wire ranking, drafts & publish",
    hint: "Rank wires, draft articles, run the editorial review workflow",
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
    suggestions: [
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
};

export const DEFAULT_PERSONA: PersonaId = "fan";

export const PERSONA_LIST = Object.values(PERSONAS);

export function isPersonaId(value: unknown): value is PersonaId {
  return value === "fan" || value === "scout" || value === "internal";
}

export function parsePersonaFromContext(
  ctx: Record<string, unknown> | undefined,
): PersonaId {
  const persona = ctx?.persona;
  return isPersonaId(persona) ? persona : DEFAULT_PERSONA;
}
