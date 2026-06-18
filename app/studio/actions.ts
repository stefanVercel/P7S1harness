"use server";

/**
 * Domain Studio server actions.
 *
 * `createDomain` turns the studio form into a real, validated `domains/<slug>/`
 * pack on disk (brand pulled from the customer URL, one persona per user
 * group), then runs `pnpm domain:validate <slug>`.
 *
 * `activateDomain` switches the running harness to a domain — it rewrites the
 * three active-domain pointers (the same writes `pnpm domain:use` performs) and
 * syncs the semantic layer into the agent sandbox.
 *
 * Note: this writes files into the project, which is how the harness authoring
 * workflow is designed to run (the dev server picks the changes up via HMR).
 */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { revalidatePath } from "next/cache";
import { extractBrandFromUrl } from "@/harness/lib/extract-brand";
import { type PersonaInput, scaffoldDomain, slugify } from "@/harness/lib/scaffold-domain";

const REPO_ROOT = resolve(process.cwd());

export interface CreateDomainState {
  readonly ok: boolean;
  readonly slug?: string;
  readonly message?: string;
  readonly error?: string;
  readonly brand?: { primary: string; accent: string; fontFamily?: string; fromSite: boolean };
  readonly files?: number;
}

export async function createDomain(
  _prev: CreateDomainState | null,
  formData: FormData,
): Promise<CreateDomainState> {
  try {
    const customerName = String(formData.get("customerName") ?? "").trim();
    const sourceUrl = String(formData.get("sourceUrl") ?? "").trim();
    const tagline = String(formData.get("tagline") ?? "").trim();

    if (!customerName) return { ok: false, error: "Enter a customer name." };
    const slug = slugify(customerName);
    if (!slug || !/^[a-z]/.test(slug)) {
      return { ok: false, error: "Customer name must start with a letter." };
    }

    // Personas arrive as parallel arrays group-label[] / group-role[].
    const labels = formData.getAll("groupLabel").map((v) => String(v));
    const roles = formData.getAll("groupRole").map((v) => String(v));
    const personas: PersonaInput[] = labels
      .map((label, i) => ({ label: label.trim(), role: (roles[i] ?? "").trim() }))
      .filter((p) => p.label);
    if (personas.length === 0) return { ok: false, error: "Add at least one user group." };

    // Brand: best-effort pull from the customer site, with safe fallbacks.
    const brand = await extractBrandFromUrl(sourceUrl);

    // Optional logo upload.
    let logo: { bytes: Uint8Array; ext: string } | null = null;
    const file = formData.get("logo");
    if (file && typeof file === "object" && "arrayBuffer" in file && (file as File).size > 0) {
      const f = file as File;
      const ext = (f.name.split(".").pop() ?? "png").toLowerCase();
      logo = { bytes: new Uint8Array(await f.arrayBuffer()), ext };
    }

    const result = scaffoldDomain({
      customerName,
      tagline,
      sourceUrl,
      brand: { primary: brand.primary, accent: brand.accent, fontFamily: brand.fontFamily },
      personas,
      logo,
    });

    // Validate the freshly written pack.
    const validate = spawnSync(
      "node",
      [join(REPO_ROOT, "harness", "scripts", "domain-cli.mjs"), "validate", result.slug],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    if (validate.status !== 0) {
      return {
        ok: false,
        error: `Domain created but failed validation:\n${validate.stdout ?? ""}${validate.stderr ?? ""}`,
        slug: result.slug,
      };
    }

    revalidatePath("/studio");
    return {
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
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to create domain." };
  }
}

export interface ActivateState {
  readonly ok: boolean;
  readonly slug?: string;
  readonly error?: string;
}

export async function activateDomain(slug: string): Promise<ActivateState> {
  try {
    if (!slug || !/^[a-z][a-z0-9-]*$/.test(slug)) {
      return { ok: false, error: "Invalid domain slug." };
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
    writeFileSync(
      join(REPO_ROOT, "domains", ".active.json"),
      `${JSON.stringify({ slug }, null, 2)}\n`,
    );

    // Sync the domain's semantic layer into the agent sandbox.
    const sync = spawnSync("node", [join(REPO_ROOT, "harness", "scripts", "sync-domain.mjs")], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    if (sync.status !== 0) {
      return { ok: false, slug, error: `Activated pointers but semantic sync failed:\n${sync.stderr ?? ""}` };
    }

    revalidatePath("/", "layout");
    return { ok: true, slug };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to activate domain." };
  }
}
