#!/usr/bin/env node
// Generic ingest for the active domain.
//
//   1. Apply every `.sql` file in `database.schemaDir` (sorted by filename).
//   2. Run the domain's seed module (`database.seedDir/index.mjs`), which
//      exports `async function seed(sql)` and owns all domain-specific upserts.
//
// The harness stays domain-agnostic: schema ordering and seed logic live in the
// domain pack. Idempotent as long as the domain's seed uses upserts.
//
//   DATABASE_URL="postgresql://...neon.tech/..." pnpm domain:ingest

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";
import { loadDomainConfig, resolveDomainPath } from "./lib/domain-resolve.mjs";

const url =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  process.env.POSTGRES_PRISMA_URL;

if (!url) {
  console.error("DATABASE_URL is not set. Point it at your Neon Postgres connection string.");
  process.exit(1);
}

const { slug, dir, config } = await loadDomainConfig();
const schemaDir = resolveDomainPath(dir, config.database.schemaDir);
const seedDir = resolveDomainPath(dir, config.database.seedDir);

const sql = postgres(url, { max: 1, prepare: false });

try {
  console.log(`Ingesting domain "${slug}"…`);

  const migrations = readdirSync(schemaDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  console.log(`Applying ${migrations.length} schema migration(s) from ${config.database.schemaDir}/…`);
  for (const file of migrations) {
    await sql.unsafe(readFileSync(join(schemaDir, file), "utf8"));
  }

  const seedEntry = join(seedDir, "index.mjs");
  if (existsSync(seedEntry)) {
    const mod = await import(seedEntry);
    if (typeof mod.seed !== "function") {
      throw new Error(`${config.database.seedDir}/index.mjs must export "seed(sql)".`);
    }
    console.log("Seeding…");
    await mod.seed(sql);
  } else {
    console.log(`No seed module at ${config.database.seedDir}/index.mjs — schema only.`);
  }

  console.log("Done.");
} catch (error) {
  console.error("Ingest failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
