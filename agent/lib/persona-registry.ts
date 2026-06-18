/**
 * Agent-side persona registry.
 *
 * Derives the runtime persona map from the ACTIVE DOMAIN config (via the
 * generated pointer), so the agent carries no domain-specific persona data.
 * This is the agent-runtime mirror of the app-side `lib/personas.ts`; both read
 * the same `domain.config`, just through environment-appropriate loaders (the
 * agent bundler resolves `.ts`; the browser bundle can't import Node built-ins).
 */
import { join } from "node:path";
import config from "./active-domain.generated.ts";
import type { PersonaConfig } from "../../harness/lib/domain-types.ts";

export type PersonaId = string;

export const PERSONA_LIST: readonly PersonaConfig[] = config.personas;

export const PERSONAS: Record<string, PersonaConfig> = Object.fromEntries(
  config.personas.map((p) => [p.slug, p]),
);

export const DEFAULT_PERSONA: PersonaId = config.personas[0]?.slug ?? "";

const REPO_ROOT = join(import.meta.dirname, "..", "..");
const DOMAIN_DIR = join(REPO_ROOT, "domains", config.slug);

export function isPersonaId(value: unknown): value is PersonaId {
  return typeof value === "string" && value in PERSONAS;
}

/** True when the persona is permitted to use the given write tool. */
export function personaAllowsWriteTool(persona: PersonaId, toolName: string): boolean {
  return PERSONAS[persona]?.writeTools.includes(toolName) ?? false;
}

/** Absolute path to a persona's system-prompt markdown in the active domain. */
export function personaSystemPromptPath(persona: PersonaId): string {
  const def = PERSONAS[persona] ?? PERSONAS[DEFAULT_PERSONA];
  return join(DOMAIN_DIR, def.systemPromptPath);
}
