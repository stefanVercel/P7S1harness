import { z } from "zod";
import { ArticlePayloadSchema, type ArticlePayload } from "./artifacts";

/**
 * Shared editorial-review contract used by both the durable workflow
 * (`workflows/editorial-review.ts`) and the API routes that drive it
 * (`app/api/editorial/*`). Keeping the schema, hook token, and the
 * natural-language instruction builders here means the workflow body, the
 * resume route, and the agent prompts can never drift apart.
 *
 * Editorial v2 is genuinely agentic: the workflow steps invoke the real Eve
 * agent (see `lib/server/agent-client.ts`). A "request changes" carries
 * free-form editor feedback plus the `feedbackId` of the persisted
 * `editorial_feedback` row, and the agent interprets that prose into minimal,
 * diffable revisions.
 */

export const ReviewDecisionSchema = z.discriminatedUnion("decision", [
  z.object({
    decision: z.literal("approve"),
    reviewer: z.string().max(120).optional(),
  }),
  z.object({
    decision: z.literal("changes_requested"),
    reviewer: z.string().max(120).optional(),
    /** Natural-language editor feedback the agent reads and acts on. */
    feedback: z.string().min(1).max(4000),
    /** Id of the persisted `editorial_feedback` row (idempotency anchor). */
    feedbackId: z.string().uuid().optional(),
  }),
]);

export type ReviewDecision = z.infer<typeof ReviewDecisionSchema>;
export type ChangeRequestDecision = Extract<
  ReviewDecision,
  { decision: "changes_requested" }
>;

/** Deterministic hook token so the review route can resume the right run. */
export function editorialHookToken(draftId: string): string {
  return `editorial:${draftId}`;
}

/**
 * Canonical desk phase derived from the workflow status (authoritative) with a
 * fallback to the draft's own status. Keeps the API and the UI in lockstep on
 * how a draft is bucketed/coloured.
 */
export type EditorialPhase =
  | "drafting"
  | "awaiting_review"
  | "revising"
  | "changes_requested"
  | "approved"
  | "published"
  | "unknown";

export function editorialPhase(
  workflowStatus?: string | null,
  draftStatus?: string | null,
): EditorialPhase {
  switch (workflowStatus) {
    case "drafting":
      return "drafting";
    case "awaiting_review":
    case "in_review":
      return "awaiting_review";
    case "revising":
      return "revising";
    case "changes_requested":
      return "changes_requested";
    case "approved":
      return "approved";
    case "published":
      return "published";
    default:
      break;
  }
  switch (draftStatus) {
    case "drafting":
      return "drafting";
    case "in_review":
      return "awaiting_review";
    case "revising":
      return "revising";
    case "changes_requested":
      return "changes_requested";
    case "approved":
      return "approved";
    case "published":
      return "published";
    default:
      return "unknown";
  }
}

export interface PhaseMeta {
  readonly label: string;
  /** Whether the agent is actively working in this phase (UI pulse). */
  readonly working: boolean;
  /** Whether this phase is awaiting an editor decision. */
  readonly awaitingReview: boolean;
  /** Terminal published state. */
  readonly published: boolean;
}

export const PHASE_META: Record<EditorialPhase, PhaseMeta> = {
  drafting: { label: "Drafting", working: true, awaitingReview: false, published: false },
  awaiting_review: { label: "Awaiting review", working: false, awaitingReview: true, published: false },
  revising: { label: "Revising", working: true, awaitingReview: false, published: false },
  changes_requested: { label: "Changes requested", working: false, awaitingReview: false, published: false },
  approved: { label: "Approved", working: false, awaitingReview: false, published: false },
  published: { label: "Published", working: false, awaitingReview: false, published: true },
  unknown: { label: "Draft", working: false, awaitingReview: false, published: false },
};

/**
 * Minimal shape of a `wire_stories` row the drafter reads. The export name is
 * kept as `RumorRow` so the editorial-review workflow's imports stay stable;
 * the fields map to the P7S1 wire feed.
 */
export interface RumorRow {
  readonly id: string;
  readonly headline?: string | null;
  readonly summary?: string | null;
  readonly category?: string | null;
  readonly source?: string | null;
  readonly status?: string | null;
  readonly priority?: number | null;
  readonly relevance_pct?: number | null;
  readonly show_id?: string | null;
  readonly channel_id?: string | null;
  readonly date?: string | null;
}

/** Format a relevance/priority score into a short label. */
export function formatFee(pct: number | string | null | undefined): string | null {
  if (pct == null) return null;
  const n = typeof pct === "string" ? Number(pct) : pct;
  if (!Number.isFinite(n) || n <= 0) return null;
  return `${Math.round(n)}% relevance`;
}

/**
 * Build a deterministic "house-style" ArticlePayload from a wire story row. In
 * v2 this seeds the draft *shell* (so the desk shows content the instant a wire
 * lands and the run stays resilient if the agent errors); the agent then
 * produces the real, polished head revision via `create_article_revision`.
 */
export function draftArticleFromRumor(wire: RumorRow): ArticlePayload {
  const headlineSrc = wire.headline ?? "P7S1 wire story";
  const category = wire.category ?? "industry";
  const status = wire.status ?? "developing";
  const rel = typeof wire.relevance_pct === "number" ? wire.relevance_pct : null;

  const headline = headlineSrc;

  const dek =
    `${category}${rel != null ? ` · ${rel}% relevance` : ""}${
      status ? ` · ${status}` : ""
    }`.trim();

  const lede =
    wire.summary ??
    `A new ${category} story has come across the wire and is currently rated "${status}"${
      rel != null ? ` at ${rel}% editorial relevance` : ""
    }.`;

  const keyFacts = [
    `Headline: ${headlineSrc}`,
    `Category: ${category}`,
    `Status: ${status}`,
    rel != null ? `Relevance: ${rel}%` : "Relevance: unreported",
    wire.priority != null ? `Priority: P${wire.priority}` : "Priority: unset",
    wire.source ? `Source: ${wire.source}` : "Source: internal wire",
  ];

  const body = [
    lede,
    "",
    `According to our newsroom wire feed, this story is currently classified as "${status}" in the ${category} desk.`,
    "",
    rel != null
      ? rel >= 70
        ? "Editorial modelling rates this as one of the higher-relevance items on the wire — a story worth leading with."
        : rel >= 45
          ? "Editorial modelling treats this as a live but mid-priority item; worth covering as the day develops."
          : "Editorial modelling treats this as lower priority for now; included for completeness rather than conviction."
      : "No relevance score is attached to this wire item yet.",
    "",
    "This draft was generated from a structured wire record and is queued for editorial review before publication.",
  ].join("\n");

  return ArticlePayloadSchema.parse({
    kind: "article",
    headline,
    dek: dek.length > 0 ? dek : undefined,
    lede,
    body,
    sections: [],
    keyFacts,
    relatedPlayerIds: wire.show_id ? [wire.show_id] : [],
    relatedClubIds: [wire.channel_id].filter((x): x is string => Boolean(x)),
    charts: [],
    cards: [],
  });
}

/**
 * Natural-language instruction the workflow hands the agent to write the very
 * first head revision for a freshly-created draft shell. The agent reads it,
 * (optionally) queries the database for more colour, and calls
 * `create_article_revision` for `draftId`.
 */
export function draftInstruction(wire: RumorRow, draftId: string): string {
  const facts = JSON.stringify(
    {
      headline: wire.headline,
      summary: wire.summary,
      category: wire.category,
      status: wire.status,
      priority: wire.priority,
      relevancePct: wire.relevance_pct,
      source: wire.source,
      showId: wire.show_id,
      channelId: wire.channel_id,
      date: wire.date,
    },
    null,
    2,
  );

  return [
    `You are the Redaktion (editorial desk)'s drafting agent. A new wire story just landed and an empty draft shell has been created for it.`,
    ``,
    `Draft id: ${draftId}`,
    `Wire id: ${wire.id}`,
    ``,
    `Wire facts (from wire_stories):`,
    facts,
    ``,
    `Write a tight, P7S1 newsroom-style news article for this wire: a sharp factual headline, a one-line dek, a strong lede, and a 2–4 paragraph body grounded ONLY in the facts above (do not invent quotes or unverified detail). Include a key-facts list. You may run a read-only query for extra context (the linked show, channel, reach) if it sharpens the piece.`,
    ``,
    `When the article is ready, call \`create_article_revision\` with { draftId: "${draftId}", payload: <full ArticlePayload>, changeSummary: "Initial draft from wire" }. Write exactly ONE revision. Do not ask for approval — this is an automated drafting run.`,
  ].join("\n");
}

/**
 * Natural-language instruction the workflow hands the agent when an editor
 * requests changes. The agent reads the current head revision, interprets the
 * feedback, and applies the *minimal* granular edits needed.
 */
export function reviseInstruction(
  feedback: string,
  draftId: string,
  feedbackId?: string,
): string {
  return [
    `You are the Internal editorial desk's revising agent. An editor reviewed the current draft and requested changes.`,
    ``,
    `Draft id: ${draftId}`,
    `${feedbackId ? `Feedback id: ${feedbackId}` : "Feedback id: (none provided)"}`,
    ``,
    `Editor feedback:`,
    `"""`,
    feedback.trim(),
    `"""`,
    ``,
    `Read the current head revision of draft ${draftId} (call \`list_article_revisions\` to fetch it), then make the SMALLEST set of edits that fully satisfy the feedback. Prefer the granular sugar tools — \`set_headline\`, \`set_dek\`, \`revise_text\`, \`add_pull_quote\`, \`add_source\` — or a single \`create_article_revision\` carrying the full revised payload. ${feedbackId ? `Always pass feedbackId: "${feedbackId}" so the new revision is linked to this request.` : ""} Write a clear, specific changeSummary describing what you changed and why. Do not ask for approval — this is an automated revision run.`,
  ].join("\n");
}
