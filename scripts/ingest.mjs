#!/usr/bin/env node
// Generate the ProSiebenSat.1 media-intelligence demo dataset and upsert it
// directly into Postgres (Neon). No data files are written to the repo — the
// database is the single source of truth.
//
//   DATABASE_URL="postgresql://...neon.tech/..." node scripts/ingest.mjs
//
// Idempotent: uses INSERT ... ON CONFLICT DO UPDATE for all tables.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";
import { generateDataset } from "./lib/generate-dataset.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const url =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  process.env.POSTGRES_PRISMA_URL;

if (!url) {
  console.error("DATABASE_URL is not set. Point it at your Neon Postgres connection string.");
  process.exit(1);
}

const migrationsDir = join(ROOT, "supabase", "migrations");
const migrations = [
  "20260613000001_init.sql",
  "20260614000001_artifacts.sql",
  "20260614000002_editorial_v2.sql",
];

const sql = postgres(url, { max: 1, prepare: false });

function fmtEUR(v) {
  if (v >= 1_000_000) return `€${(v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1)}m`;
  if (v >= 1_000) return `€${Math.round(v / 1_000)}k`;
  return `€${v}`;
}

try {
  console.log("Applying schema migrations…");
  for (const file of migrations) {
    await sql.unsafe(readFileSync(join(migrationsDir, file), "utf8"));
  }

  console.log("Generating dataset…");
  const { channels, shows, advertisers, campaigns, audienceSegments, wireStories, news, meta } =
    generateDataset();

  console.log(`Upserting ${channels.length} channels…`);
  for (const c of channels) {
    await sql`
      insert into public.channels (
        id, name, short_name, type, launched, hq_city, owner, flagship_show,
        target_demo, weekly_reach_m, avg_daily_reach_m, share_of_viewing_pct,
        ad_revenue_eur, primary_color, secondary_color
      ) values (
        ${c.id}, ${c.name}, ${c.short_name}, ${c.type}, ${c.launched}, ${c.hq_city},
        ${c.owner}, ${c.flagship_show}, ${c.target_demo}, ${c.weekly_reach_m},
        ${c.avg_daily_reach_m}, ${c.share_of_viewing_pct}, ${c.ad_revenue_eur},
        ${c.primary_color}, ${c.secondary_color}
      )
      on conflict (id) do update set
        name = excluded.name,
        weekly_reach_m = excluded.weekly_reach_m,
        share_of_viewing_pct = excluded.share_of_viewing_pct,
        ad_revenue_eur = excluded.ad_revenue_eur,
        flagship_show = excluded.flagship_show
    `;
  }

  console.log(`Upserting ${shows.length} shows…`);
  for (const s of shows) {
    await sql`
      insert into public.shows (
        id, channel_id, channel_name, title, genre, format, slot, weekday, season,
        episodes, first_aired, rights_until, is_flagship, is_original, avg_viewers_m,
        target_demo, demo_share_pct, ad_slots, cpm_eur, status
      ) values (
        ${s.id}, ${s.channel_id}, ${s.channel_name}, ${s.title}, ${s.genre}, ${s.format},
        ${s.slot}, ${s.weekday}, ${s.season}, ${s.episodes}, ${s.first_aired}, ${s.rights_until},
        ${s.is_flagship}, ${s.is_original}, ${s.avg_viewers_m}, ${s.target_demo},
        ${s.demo_share_pct}, ${s.ad_slots}, ${s.cpm_eur}, ${s.status}
      )
      on conflict (id) do update set
        avg_viewers_m = excluded.avg_viewers_m,
        demo_share_pct = excluded.demo_share_pct,
        cpm_eur = excluded.cpm_eur,
        status = excluded.status,
        rights_until = excluded.rights_until
    `;
  }

  console.log(`Upserting ${advertisers.length} advertisers…`);
  for (const a of advertisers) {
    await sql`
      insert into public.advertisers (
        id, name, sector, hq_city, primary_demo, annual_budget_eur, is_key_account
      ) values (
        ${a.id}, ${a.name}, ${a.sector}, ${a.hq_city}, ${a.primary_demo},
        ${a.annual_budget_eur}, ${a.is_key_account}
      )
      on conflict (id) do update set
        annual_budget_eur = excluded.annual_budget_eur,
        is_key_account = excluded.is_key_account
    `;
  }

  console.log(`Upserting ${campaigns.length} campaigns…`);
  for (const c of campaigns) {
    await sql`
      insert into public.campaigns (
        id, advertiser_id, advertiser_name, name, quarter, budget_eur, channels,
        primary_demo, reach_m, cpm_eur, status, flight_start, flight_end
      ) values (
        ${c.id}, ${c.advertiser_id}, ${c.advertiser_name}, ${c.name}, ${c.quarter},
        ${c.budget_eur}, ${c.channels}, ${c.primary_demo}, ${c.reach_m}, ${c.cpm_eur},
        ${c.status}, ${c.flight_start}, ${c.flight_end}
      )
      on conflict (id) do update set
        budget_eur = excluded.budget_eur,
        reach_m = excluded.reach_m,
        status = excluded.status
    `;
  }

  console.log(`Upserting ${audienceSegments.length} audience segments…`);
  for (const s of audienceSegments) {
    await sql`
      insert into public.audience_segments (
        id, name, description, size_m, index_vs_pop, avg_age, top_channel_id, top_genre
      ) values (
        ${s.id}, ${s.name}, ${s.description}, ${s.size_m}, ${s.index_vs_pop},
        ${s.avg_age}, ${s.top_channel_id}, ${s.top_genre}
      )
      on conflict (id) do update set
        size_m = excluded.size_m,
        index_vs_pop = excluded.index_vs_pop
    `;
  }

  console.log(`Upserting ${wireStories.length} wire stories…`);
  for (const w of wireStories) {
    await sql`
      insert into public.wire_stories (
        id, show_id, channel_id, category, headline, summary, source, date,
        priority, relevance_pct, status
      ) values (
        ${w.id}, ${w.show_id}, ${w.channel_id}, ${w.category}, ${w.headline},
        ${w.summary}, ${w.source}, ${w.date}, ${w.priority}, ${w.relevance_pct}, ${w.status}
      )
      on conflict (id) do update set
        relevance_pct = excluded.relevance_pct,
        status = excluded.status,
        summary = excluded.summary
    `;
  }

  console.log(`Upserting ${news.length} news items…`);
  for (const n of news) {
    await sql`
      insert into public.news (
        id, date, category, channel_id, show_id, headline, summary, source
      ) values (
        ${n.id}, ${n.date}, ${n.category}, ${n.channel_id}, ${n.show_id},
        ${n.headline}, ${n.summary}, ${n.source}
      )
      on conflict (id) do update set
        headline = excluded.headline,
        summary = excluded.summary
    `;
  }

  const [{ channels: channelCount }] = await sql`select count(*)::int as channels from public.channels`;
  const [{ shows: showCount }] = await sql`select count(*)::int as shows from public.shows`;
  console.log(
    `Done. channels=${channelCount} shows=${showCount} total ad revenue=${fmtEUR(meta.total_ad_revenue_eur)}`,
  );
} catch (error) {
  console.error("Ingest failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
