#!/usr/bin/env node
/**
 * Domain Studio Node worker.
 *
 * Runs in a clean Node process (spawned by `app/studio/actions.ts`) so all the
 * filesystem + scaffolding work lives OUTSIDE the Next/Turbopack bundle. This
 * is the harness AUTHORING path: it writes files into the project, which works
 * in the v0 dev/preview environment but not on a read-only serverless deploy.
 *
 * Commands:
 *   node harness/scripts/studio.mjs create     # reads a JSON payload on stdin
 *   node harness/scripts/studio.mjs activate <slug>
 *
 * Output: a single JSON object wrapped in sentinels (\0RESULT\0 … \0END\0) on
 * stdout, so the caller can extract it even if a dependency logs to stdout.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { extractBrandFromUrl } from "../lib/extract-brand.ts";
import { scaffoldDomain } from "../lib/scaffold-domain.ts";

const REPO_ROOT = resolve(process.cwd());

function emit(result) {
  process.stdout.write(`\u0000RESULT\u0000${JSON.stringify(result)}\u0000END\u0000`);
}

async function create() {
  const raw = readFileSync(0, "utf8") || "{}";
  const payload = JSON.parse(raw);

  // Best-effort brand pull from the customer site (safe fallbacks inside).
  const brand = await extractBrandFromUrl(payload.sourceUrl ?? "");

  let logo = null;
  if (payload.logoBase64) {
    logo = {
      bytes: new Uint8Array(Buffer.from(payload.logoBase64, "base64")),
      ext: payload.logoExt || "png",
    };
  }

  const result = scaffoldDomain({
    customerName: payload.customerName,
    tagline: payload.tagline,
    sourceUrl: payload.sourceUrl,
    brand: { primary: brand.primary, accent: brand.accent, fontFamily: brand.fontFamily },
    personas: payload.personas ?? [],
    logo,
  });

  // Validate the freshly written pack with the existing domain CLI.
  const validate = spawnSync(
    "node",
    [join(REPO_ROOT, "harness", "scripts", "domain-cli.mjs"), "validate", result.slug],
    { cwd: REPO_ROOT, encoding: "utf8" },
  );
  if (validate.status !== 0) {
    emit({
      ok: false,
      slug: result.slug,
      error: `Domain created but failed validation:\n${validate.stdout ?? ""}${validate.stderr ?? ""}`,
    });
    return;
  }

  emit({
    ok: true,
    slug: result.slug,
    files: result.files.length,
    brand: {
      primary: brand.primary,
      accent: brand.accent,
      fontFamily: brand.fontFamily,
      fromSite: brand.fromSite,
    },
    message: `Created domains/${result.slug} (${result.files.length} files) and validated it.`,
  });
}

function activate() {
  const slug = process.argv[3];
  if (!slug || !/^[a-z][a-z0-9-]*$/.test(slug)) {
    emit({ ok: false, error: "Invalid domain slug." });
    return;
  }
  // App entry (Next — extensionless import).
  writeFileSync(
    join(REPO_ROOT, "domain.config.ts"),
    `/**\n * ACTIVE DOMAIN — app/browser entry point (mechanism A: root re-export).\n *\n * Switch domains with \`pnpm domain:use <slug>\` or the Domain Studio.\n */\nexport { default } from "./domains/${slug}/domain.config";\n`,
  );
  // Agent entry (eve — explicit .ts).
  writeFileSync(
    join(REPO_ROOT, "agent", "lib", "active-domain.generated.ts"),
    `/**\n * ACTIVE DOMAIN — agent runtime entry point. GENERATED. Do not edit by hand.\n */\nexport { default } from "../../domains/${slug}/domain.config.ts";\n`,
  );
  // Node entry (scripts — JSON pointer).
  writeFileSync(join(REPO_ROOT, "domains", ".active.json"), `${JSON.stringify({ slug }, null, 2)}\n`);

  // Sync the domain's semantic layer into the agent sandbox.
  const sync = spawnSync("node", [join(REPO_ROOT, "harness", "scripts", "sync-domain.mjs")], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  if (sync.status !== 0) {
    emit({ ok: false, slug, error: `Activated pointers but semantic sync failed:\n${sync.stderr ?? ""}` });
    return;
  }
  emit({ ok: true, slug });
}

async function main() {
  const cmd = process.argv[2];
  if (cmd === "create") return create();
  if (cmd === "activate") return activate();
  emit({ ok: false, error: `Unknown studio command: ${cmd ?? "(none)"}` });
}

main().catch((err) => {
  emit({ ok: false, error: err instanceof Error ? err.message : String(err) });
});
