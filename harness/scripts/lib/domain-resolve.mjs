// Shared Node-side helpers for resolving the active domain.
//
// Node 24 strips TypeScript types on import, so we can import a domain's
// `domain.config.ts` directly (it has only a type-only import). The active
// slug comes from `domains/.active.json` (written by `pnpm domain:use`), which
// keeps Node out of the Next/eve extension tug-of-war over `domain.config.ts`.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const DOMAINS_DIR = join(REPO_ROOT, "domains");
const ACTIVE_POINTER = join(DOMAINS_DIR, ".active.json");

/** Read the active domain slug (env override wins, then the JSON pointer). */
export function activeSlug() {
  if (process.env.ACTIVE_DOMAIN) return process.env.ACTIVE_DOMAIN;
  if (!existsSync(ACTIVE_POINTER)) {
    throw new Error(
      `No active domain. Expected ${ACTIVE_POINTER} — run \`pnpm domain:use <slug>\`.`,
    );
  }
  const { slug } = JSON.parse(readFileSync(ACTIVE_POINTER, "utf8"));
  if (!slug) throw new Error(`${ACTIVE_POINTER} is missing a "slug".`);
  return slug;
}

/** Absolute path to a domain directory. */
export function domainDir(slug) {
  return join(DOMAINS_DIR, slug);
}

/** Dynamically import a domain's config (Node strips TS types on the fly). */
export async function loadDomainConfig(slug = activeSlug()) {
  const dir = domainDir(slug);
  if (!existsSync(dir)) {
    throw new Error(`Domain "${slug}" not found at ${dir}.`);
  }
  const mod = await import(join(dir, "domain.config.ts"));
  const config = mod.default;
  if (!config || typeof config !== "object") {
    throw new Error(`domains/${slug}/domain.config.ts has no default export.`);
  }
  return { slug, dir, config };
}

/** Resolve a domain-relative path to an absolute one. */
export function resolveDomainPath(dir, relativePath) {
  return join(dir, relativePath);
}
