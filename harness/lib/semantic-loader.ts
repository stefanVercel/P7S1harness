/**
 * Server-only reader for the active domain's semantic layer.
 *
 * Resolves `database.semanticLayerDir` against the active domain directory and
 * reads files from it. Uses Node built-ins, so import this only from server
 * code (route handlers, RSC, scripts) — never from a client component.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import config from "@/domain.config";

/** Absolute path to the active domain directory. */
export function domainDir(): string {
  return join(process.cwd(), "domains", config.slug);
}

/** Absolute path to the active domain's semantic-layer directory. */
export function semanticLayerDir(): string {
  return join(domainDir(), config.database.semanticLayerDir);
}

/** Read a file from the active domain's semantic layer (path relative to it). */
export function readSemanticFile(relativePath: string): string {
  return readFileSync(join(semanticLayerDir(), relativePath), "utf8");
}

/** List the top-level entries in the active domain's semantic layer. */
export function listSemanticEntries(): string[] {
  return readdirSync(semanticLayerDir());
}
