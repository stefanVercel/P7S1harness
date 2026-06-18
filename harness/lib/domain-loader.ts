/**
 * App-side active-domain accessor.
 *
 * Next.js / browser code reads the active domain through this module (or
 * directly via `@/domain.config`). It must stay free of Node built-ins so it
 * can be pulled into client bundles (`lib/personas.ts` → client components).
 *
 * Agents and Node scripts use their own loaders:
 *   - agent runtime → `agent/lib/active-domain.generated.ts`
 *   - node scripts  → `harness/scripts/lib/domain-resolve.mjs`
 */
import config from "@/domain.config";
import type { DomainConfig, PersonaConfig } from "@/harness/lib/domain-types";

export function getDomainConfig(): DomainConfig {
  return config;
}

export function getPersonas(): readonly PersonaConfig[] {
  return config.personas;
}

export function getPersonaBySlug(slug: string): PersonaConfig | undefined {
  return config.personas.find((p) => p.slug === slug);
}

export { config };
export default config;
