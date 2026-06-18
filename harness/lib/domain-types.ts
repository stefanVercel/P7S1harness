/**
 * THE CONTRACT.
 *
 * This is the only interface the invariant harness depends on. Every domain
 * pack (`domains/<slug>/domain.config.ts`) exports a default object that
 * satisfies `DomainConfig`. Nothing in `harness/`, `app/`, `agent/`, `lib/`, or
 * `scripts/` may hard-code a domain string — they read everything through the
 * active domain config instead.
 *
 * Path fields (`systemPromptPath`, `schemaDir`, `semanticLayerDir`, the `docs`
 * entries, `glossaryPath`) are RELATIVE to the domain directory and are stored
 * as plain strings so this module stays import-safe in the browser bundle
 * (`lib/personas.ts` is consumed by a client component). Node/agent-side
 * loaders resolve them to absolute paths; the client only ever reads the plain
 * data (labels, prompts, brand URLs).
 */

export interface BrandConfig {
  /** Primary brand color (hex). */
  readonly primary: string;
  /** Accent color (hex). */
  readonly accent: string;
  /** Public URL to the full logo, e.g. `/domains/<slug>/logo-full.png`. */
  readonly logo: string;
  /** Public URL to the favicon / mark. */
  readonly favicon: string;
  /** Public URL to the Open Graph share image. */
  readonly ogImage: string;
  /** Optional human-readable font family name (informational). */
  readonly fontFamily?: string;
  /**
   * Optional URL of the customer website this brand was derived from. Recorded
   * by the Domain Studio scaffolder so the design source stays traceable.
   */
  readonly sourceUrl?: string;
}

export interface ExamplePrompt {
  /** Short chip label shown in the UI. */
  readonly label: string;
  /** The full prompt sent when the chip is clicked. */
  readonly prompt: string;
}

/** Answer mode the chat surface defaults to for a persona. */
export type PersonaMode = "customer" | "demo";

export interface PersonaConfig {
  /**
   * Stable persona id. Doubles as the runtime key the agent uses to gate
   * write tools and select instructions. For P7S1 these are
   * `fan` | `scout` | `internal`.
   */
  readonly slug: string;
  /** Display name, e.g. "Plattform-Team". */
  readonly label: string;
  /** One-line role description. */
  readonly role: string;
  /** Short tagline shown under the label. */
  readonly tagline: string;
  /** Longer hint describing what this persona can do. */
  readonly hint: string;
  /** Persona system prompt markdown, relative to the domain dir. */
  readonly systemPromptPath: string;
  /** Suggestion chips for this persona. */
  readonly examplePrompts: readonly ExamplePrompt[];
  /**
   * Agent skills this persona loads. Load-bearing: selects which instruction
   * sets are available for the persona.
   */
  readonly skills: readonly string[];
  /**
   * Write-tool allowlist enforced at runtime by the dynamic tool resolvers
   * (see `agent/lib/persona-context.ts`). Adding a write tool here is what
   * actually grants the persona access to it.
   */
  readonly writeTools: readonly string[];
  /** Optional default answer mode for this persona. */
  readonly defaultMode?: PersonaMode;
}

export interface DatabaseConfig {
  /** Ordered SQL migrations dir, relative to the domain dir (e.g. `schema`). */
  readonly schemaDir: string;
  /** Seed module dir, relative to the domain dir (e.g. `seed`). */
  readonly seedDir: string;
  /** Semantic-layer dir, relative to the domain dir (e.g. `semantic-layer`). */
  readonly semanticLayerDir: string;
}

export interface AgentConfig {
  /** Global system prompt text, or a path to a `.md` relative to the domain dir. */
  readonly globalSystemPrompt?: string;
  /** Glossary path relative to the domain dir. */
  readonly glossaryPath?: string;
  readonly answerStyle: {
    /** One-line description of the agent's voice. */
    readonly voice: string;
    /** Topics the agent should avoid. */
    readonly avoid?: readonly string[];
  };
}

export interface DocsConfig {
  readonly architecturePath: string;
  readonly demoPath: string;
  readonly dataPath: string;
}

export interface DomainConfig {
  /** Lowercase slug; also the directory name under `domains/`. */
  readonly slug: string;
  /** Product name, used for page title and headings. */
  readonly name: string;
  /** One-line product tagline. */
  readonly tagline: string;
  readonly brand: BrandConfig;
  readonly personas: readonly PersonaConfig[];
  readonly database: DatabaseConfig;
  readonly agent: AgentConfig;
  readonly docs: DocsConfig;
  /** Optional per-domain scripts, run via `pnpm domain:run <name>`. */
  readonly scripts?: Readonly<Record<string, string>>;
}

/** Fields a domain config must minimally provide, used by the validator. */
export const REQUIRED_PATH_FIELDS = [
  "database.schemaDir",
  "database.seedDir",
  "database.semanticLayerDir",
  "docs.architecturePath",
  "docs.demoPath",
  "docs.dataPath",
] as const;
