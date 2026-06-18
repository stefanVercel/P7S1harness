import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { start } from "workflow/api";
import { editorialReview } from "@/workflows/editorial-review";
import { insertRow, getStoreSql } from "@/lib/server/artifact-store";

export const runtime = "nodejs";

/**
 * Insert a demo wire story, then kick off the durable editorial-review
 * workflow for it. The workflow drafts an article (status in_review) and
 * suspends awaiting a human decision via `app/api/editorial/review`.
 */

const DEMO_WIRES: ReadonlyArray<{
  headline: string;
  category: string;
  status: string;
  priority: number;
  relevance_pct: number;
  summary: string;
}> = [
  {
    headline: "Joyn posts record monthly active users as AVOD reach climbs",
    category: "streaming",
    status: "confirmed",
    priority: 1,
    relevance_pct: 82,
    summary:
      "ProSiebenSat.1's streamer Joyn reported its strongest month yet, with double-digit growth in monthly active users and ad-supported watch time.",
  },
  {
    headline: "Automotive ad budgets shift toward connected TV for Q4",
    category: "advertising",
    status: "developing",
    priority: 2,
    relevance_pct: 64,
    summary:
      "Agencies signal that automotive clients are moving Q4 spend into addressable and connected-TV inventory, lifting demand for premium AVOD slots.",
  },
  {
    headline: "Sat.1 primetime entertainment slot tops target-group share",
    category: "ratings",
    status: "confirmed",
    priority: 2,
    relevance_pct: 58,
    summary:
      "A Sat.1 primetime entertainment format led its slot among the 14–49 target group, outperforming the prior-week average.",
  },
];

export async function POST() {
  if (!getStoreSql()) {
    return NextResponse.json(
      { ok: false, error: "DATABASE_URL is not configured." },
      { status: 503 },
    );
  }

  const seed = DEMO_WIRES[Math.floor(Math.random() * DEMO_WIRES.length)];
  const rumorId = `sim-${nanoid(10)}`;

  try {
    await insertRow("wire_stories", {
      id: rumorId,
      headline: seed.headline,
      category: seed.category,
      status: seed.status,
      priority: seed.priority,
      relevance_pct: seed.relevance_pct,
      source: "P7S1 wire simulation",
      date: new Date().toISOString().slice(0, 10),
      summary: seed.summary,
      // Stamp so the cron poller never double-drafts a simulated wire.
      drafted_at: new Date().toISOString(),
    });

    const run = await start(editorialReview, [rumorId]);

    return NextResponse.json({
      ok: true,
      rumorId,
      runId: run.runId,
      rumor: seed,
      message: `Started editorial workflow for "${seed.headline}".`,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
