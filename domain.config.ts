/**
 * ACTIVE DOMAIN — app/browser entry point (mechanism A: root re-export).
 *
 * The whole harness reads the active domain through this one module. Switch
 * domains with `pnpm domain:use <slug>`, which rewrites this file (plus the
 * agent-side pointer `agent/lib/active-domain.generated.ts` and the Node
 * pointer `domains/.active.json`).
 *
 * Extensionless import on purpose: this file is compiled by Next.js, which does
 * not allow `.ts` import specifiers.
 */
export { default } from "./domains/p7s1/domain.config";
