#!/usr/bin/env node
// Sync the active domain's semantic layer into the eve sandbox workspace.
//
// The model reads its semantic layer from `agent/sandbox/workspace/semantic-layer/`
// (seeded into `/workspace` at session start). That directory is GENERATED — its
// canonical source is `domains/<active>/semantic-layer/`. This script regenerates
// it, and runs automatically on `predev`/`prebuild`/`domain:use`.

import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT, loadDomainConfig, resolveDomainPath } from "./lib/domain-resolve.mjs";

const WORKSPACE_SL = join(REPO_ROOT, "agent", "sandbox", "workspace", "semantic-layer");

const { slug, dir, config } = await loadDomainConfig();
const source = resolveDomainPath(dir, config.database.semanticLayerDir);

if (!existsSync(source)) {
  console.error(`Semantic layer not found for "${slug}" at ${source}.`);
  process.exit(1);
}

rmSync(WORKSPACE_SL, { recursive: true, force: true });
mkdirSync(WORKSPACE_SL, { recursive: true });
cpSync(source, WORKSPACE_SL, { recursive: true });

console.log(`Synced semantic layer: domains/${slug}/${config.database.semanticLayerDir} → agent/sandbox/workspace/semantic-layer`);
