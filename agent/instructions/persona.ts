/**
 * Per-turn persona injection. At the start of every turn we recover the active
 * persona from the client context and swap in that persona's markdown system
 * instructions, so one agent presents several distinct voices and tool
 * policies without separate deployments. The base instructions are static
 * markdown; this is the only dynamic, persona-specific layer.
 *
 * Persona prompt files come from the ACTIVE DOMAIN pack
 * (`domains/<slug>/personas/<persona>.md`), resolved by the agent-side persona
 * registry — nothing here is hard-coded to a domain.
 */
import { readFileSync } from "node:fs";
import { defineDynamic, defineInstructions } from "eve/instructions";
import { personaFromMessages } from "../lib/persona-context.ts";
import { personaSystemPromptPath } from "../lib/persona-registry.ts";

export default defineDynamic({
  events: {
    "turn.started": async (_event, ctx) => {
      const persona = personaFromMessages(ctx.messages);
      const markdown = readFileSync(personaSystemPromptPath(persona), "utf8");
      return defineInstructions({ markdown });
    },
  },
});
