#!/usr/bin/env node
// Moved. Ingest is now domain-driven and lives in the harness layer.
// This shim keeps `node scripts/ingest.mjs` working; it ingests the ACTIVE domain.
//
//   pnpm domain:ingest        (preferred)
//   node scripts/ingest.mjs   (equivalent)
import "../harness/scripts/db-ingest.mjs";
