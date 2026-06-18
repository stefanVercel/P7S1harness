"use server";

/**
 * Domain Studio server actions.
 *
 * IMPORTANT: this file must NOT statically import any `node:*` module or any
 * helper that does (`scaffold-domain`, `extract-brand`). Turbopack statically
 * analyzes `child_process`/`fs` usage and either tries to bundle spawned `.mjs`
 * scripts as modules or traces the whole project into the serverless output —
 * which breaks `next build`. Instead, all filesystem work is delegated to a
 * separate Node worker (`harness/scripts/studio.mjs`) that we launch through
 * `process.getBuiltinModule("node:child_process")`, a runtime call the bundler
 * cannot see.
 *
 * This is the harness AUTHORING flow: it writes files into the project, which
 * works in the v0 dev/preview environment. On a read-only serverless deploy the
 * worker can't write files or spawn Node, so these actions return an error
 * there — create domains in your authoring environment (or via `pnpm
 * domain:new`) and commit them.
 */
import { revalidatePath } from "next/cache";

// Type-only import — erased at compile time, invisible to the bundler.
type SpawnSync = typeof import("node:child_process").spawnSync;

interface StudioResult {
  ok: boolean;
  slug?: string;
  files?: number;
  message?: string;
  error?: string;
  brand?: { primary: string; accent: string; fontFamily?: string; fromSite: boolean };
}

/**
 * Run the Node worker out-of-band. `process.getBuiltinModule` is resolved at
 * runtime, so Turbopack never sees a `child_process` binding to trace.
 */
function runWorker(args: string[], input?: string): StudioResult {
  const proc = process as unknown as {
    getBuiltinModule?: (id: string) => { spawnSync: SpawnSync };
    cwd: () => string;
  };
  if (typeof proc.getBuiltinModule !== "function") {
    return { ok: false, error: "Domain Studio is only available in a Node runtime." };
  }
  const { spawnSync } = proc.getBuiltinModule("node:child_process");
  const cwd = proc.cwd();
  const res = spawnSync("node", [`${cwd}/harness/scripts/studio.mjs`, ...args], {
    cwd,
    input,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const stdout = res.stdout ?? "";
  const match = stdout.match(/\u0000RESULT\u0000([\s\S]*?)\u0000END\u0000/);
  if (!match) {
    const detail = res.stderr || stdout || res.error?.message || "no output";
    return {
      ok: false,
      error: `Domain Studio worker failed. This usually means the app is running on a read-only deployment rather than your authoring environment.\n\n${detail}`,
    };
  }
  try {
    return JSON.parse(match[1]) as StudioResult;
  } catch {
    return { ok: false, error: "Could not parse the Domain Studio worker response." };
  }
}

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
  const customerName = String(formData.get("customerName") ?? "").trim();
  const sourceUrl = String(formData.get("sourceUrl") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();

  if (!customerName) return { ok: false, error: "Enter a customer name." };

  // Personas arrive as parallel arrays groupLabel[] / groupRole[].
  const labels = formData.getAll("groupLabel").map((v) => String(v));
  const roles = formData.getAll("groupRole").map((v) => String(v));
  const personas = labels
    .map((label, i) => ({ label: label.trim(), role: (roles[i] ?? "").trim() }))
    .filter((p) => p.label);
  if (personas.length === 0) return { ok: false, error: "Add at least one user group." };

  // Optional logo upload → base64 so it survives the JSON hop to the worker.
  let logoBase64: string | undefined;
  let logoExt: string | undefined;
  const file = formData.get("logo");
  if (file && typeof file === "object" && "arrayBuffer" in file && (file as File).size > 0) {
    const f = file as File;
    logoExt = (f.name.split(".").pop() ?? "png").toLowerCase();
    logoBase64 = Buffer.from(await f.arrayBuffer()).toString("base64");
  }

  const payload = JSON.stringify({ customerName, sourceUrl, tagline, personas, logoBase64, logoExt });
  const result = runWorker(["create"], payload);

  if (result.ok) revalidatePath("/studio");
  return {
    ok: result.ok,
    slug: result.slug,
    files: result.files,
    message: result.message,
    error: result.error,
    brand: result.brand,
  };
}

export interface ActivateState {
  readonly ok: boolean;
  readonly slug?: string;
  readonly error?: string;
}

export async function activateDomain(slug: string): Promise<ActivateState> {
  if (!slug || !/^[a-z][a-z0-9-]*$/.test(slug)) {
    return { ok: false, error: "Invalid domain slug." };
  }
  const result = runWorker(["activate", slug]);
  if (result.ok) revalidatePath("/", "layout");
  return { ok: result.ok, slug: result.slug ?? slug, error: result.error };
}
