/**
 * App-side persona registry (browser-safe).
 *
 * Personas are no longer hard-coded here — they are DERIVED from the active
 * domain config (`@/domain.config`, mechanism A root re-export). This module
 * keeps the same public API the UI already consumes (`PERSONAS`,
 * `PERSONA_LIST`, `DEFAULT_PERSONA`, `isPersonaId`, `parsePersonaFromContext`),
 * so switching domains swaps the persona set with no component changes.
 *
 * The domain config is pure data with a type-only import, so importing it here
 * keeps this module free of Node built-ins and safe for client components. The
 * agent runtime has its own mirror (`agent/lib/persona-registry.ts`) that reads
 * the same config through an extension-qualified loader.
 *
 * `skills`/`writeTools` remain load-bearing: `writeTools` is the allowlist the
 * agent enforces at runtime (see `agent/lib/persona-context.ts`). The values
 * now originate in `domains/<slug>/domain.config.ts`.
 */
import domain from "@/domain.config";

/** Persona ids are domain-defined slugs (e.g. `fan` | `scout` | `internal`). */
export type PersonaId = string;

export type PersonaDefinition = {
  readonly id: PersonaId;
  readonly label: string;
  readonly tagline: string;
  readonly hint: string;
  readonly skills: readonly string[];
  readonly writeTools: readonly string[];
  readonly suggestions: readonly { readonly label: string; readonly prompt: string }[];
};

export const PERSONA_LIST: readonly PersonaDefinition[] = domain.personas.map((p) => ({
  id: p.slug,
  label: p.label,
  tagline: p.tagline,
  hint: p.hint,
  skills: p.skills,
  writeTools: p.writeTools,
  suggestions: p.examplePrompts,
}));

export const PERSONAS: Record<PersonaId, PersonaDefinition> = Object.fromEntries(
  PERSONA_LIST.map((p) => [p.id, p]),
);

export const DEFAULT_PERSONA: PersonaId = PERSONA_LIST[0]?.id ?? "";

const PERSONA_IDS = new Set(PERSONA_LIST.map((p) => p.id));

export function isPersonaId(value: unknown): value is PersonaId {
  return typeof value === "string" && PERSONA_IDS.has(value);
}

export function parsePersonaFromContext(
  ctx: Record<string, unknown> | undefined,
): PersonaId {
  const persona = ctx?.persona;
  return isPersonaId(persona) ? persona : DEFAULT_PERSONA;
}
