"use client";

/**
 * Domain Studio form. Captures a customer (name + website to copy the design
 * system from), a logo, and a flexible set of user groups, then calls the
 * `createDomain` server action to scaffold a real, validated domain pack. On
 * success it offers a one-click Activate that switches the running harness.
 */
import Link from "next/link";
import { useActionState, useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { activateDomain, createDomain } from "../actions";

interface GroupRow {
  readonly id: string;
  label: string;
  role: string;
}

const DEFAULT_GROUPS: GroupRow[] = [
  { id: "g1", label: "Plattform-Team", role: "Read-only triage & dashboards" },
  { id: "g2", label: "Vertrieb", role: "Media plans, proposals & watchlists" },
  { id: "g3", label: "Redaktion", role: "Wire ranking, drafts & publish" },
];

export function StudioForm() {
  const [state, formAction, pending] = useActionState(createDomain, null);
  const [groups, setGroups] = useState<GroupRow[]>(DEFAULT_GROUPS);
  const [logoName, setLogoName] = useState<string>("");
  const baseId = useId();

  function updateGroup(id: string, patch: Partial<GroupRow>) {
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }
  function addGroup() {
    setGroups((prev) => [...prev, { id: `${baseId}-${prev.length}-${Date.now()}`, label: "", role: "" }]);
  }
  function removeGroup(id: string) {
    setGroups((prev) => (prev.length > 1 ? prev.filter((g) => g.id !== id) : prev));
  }

  if (state?.ok) {
    return <SuccessPanel slug={state.slug!} files={state.files ?? 0} brand={state.brand} />;
  }

  return (
    <form action={formAction} className="flex flex-col gap-8">
      {state?.error ? (
        <p
          role="alert"
          className="whitespace-pre-wrap rounded-sm border border-destructive/40 bg-[var(--tm-accent-soft)] px-4 py-3 text-sm text-[var(--tm-text)]"
        >
          {state.error}
        </p>
      ) : null}

      {/* Customer */}
      <section className="flex flex-col gap-4">
        <SectionHeading step="1" title="Who is your customer?" />
        <Field label="Customer name" hint="Becomes the domain name and slug.">
          <Input name="customerName" required placeholder="e.g. FC Bayern, Personio, ACME Media" />
        </Field>
        <Field
          label="Customer website"
          hint="We pull brand colors and fonts from this URL to seed the design system."
        >
          <Input name="sourceUrl" type="url" inputMode="url" placeholder="https://fcbayern.com" />
        </Field>
        <Field label="Tagline" hint="Optional. One line describing the harness. Auto-generated if blank.">
          <Textarea name="tagline" rows={2} placeholder="One agent, three teams…" />
        </Field>
      </section>

      {/* Logo */}
      <section className="flex flex-col gap-4">
        <SectionHeading step="2" title="Add a logo" />
        <Field label="Logo file" hint="PNG or SVG. Optional — we generate a branded mark if you skip it.">
          <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-input bg-transparent px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-[var(--tm-table-header-bg)]">
            <input
              type="file"
              name="logo"
              accept="image/png,image/svg+xml,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => setLogoName(e.target.files?.[0]?.name ?? "")}
            />
            <span className="rounded-sm border border-[var(--tm-navy)] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[var(--tm-navy)]">
              Choose file
            </span>
            <span className="truncate">{logoName || "No file selected"}</span>
          </label>
        </Field>
      </section>

      {/* User groups */}
      <section className="flex flex-col gap-4">
        <SectionHeading
          step="3"
          title="Name your user groups"
          subtitle="One persona per group — like Plattform-Team, Vertrieb, Redaktion."
        />
        <div className="flex flex-col gap-3">
          {groups.map((g, i) => (
            <div
              key={g.id}
              className="grid grid-cols-1 gap-2 rounded-sm border border-[var(--tm-border)] bg-[var(--tm-box-bg)] p-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-center"
            >
              <Input
                name="groupLabel"
                value={g.label}
                onChange={(e) => updateGroup(g.id, { label: e.target.value })}
                placeholder={`Group ${i + 1} name`}
                aria-label={`User group ${i + 1} name`}
              />
              <Input
                name="groupRole"
                value={g.role}
                onChange={(e) => updateGroup(g.id, { role: e.target.value })}
                placeholder="What they do (role)"
                aria-label={`User group ${i + 1} role`}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeGroup(g.id)}
                disabled={groups.length <= 1}
                className="justify-self-start sm:justify-self-auto"
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
        <div>
          <Button type="button" variant="outline" size="sm" onClick={addGroup}>
            + Add user group
          </Button>
        </div>
      </section>

      <div className="flex items-center gap-3 border-t border-[var(--tm-border)] pt-6">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Creating domain…" : "Create domain"}
        </Button>
        <Link
          href="/"
          className="text-sm font-semibold text-[var(--tm-link)] underline-offset-4 hover:underline"
        >
          Back to harness
        </Link>
      </div>
    </form>
  );
}

function SuccessPanel({
  slug,
  files,
  brand,
}: {
  readonly slug: string;
  readonly files: number;
  readonly brand?: { primary: string; accent: string; fontFamily?: string; fromSite: boolean };
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string>("");

  function activate() {
    setError("");
    startTransition(async () => {
      const res = await activateDomain(slug);
      if (res.ok) {
        window.location.href = "/";
      } else {
        setError(res.error ?? "Activation failed.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-sm border border-[var(--tm-value-up)]/40 bg-[var(--tm-navy-soft)] px-4 py-4">
        <h2 className="text-base font-bold text-[var(--tm-text)]">Domain created</h2>
        <p className="mt-1 text-sm text-[var(--tm-text-muted)]">
          Scaffolded{" "}
          <code className="rounded-sm bg-[var(--tm-table-header-bg)] px-1.5 py-0.5 font-mono text-[var(--tm-text)]">
            domains/{slug}
          </code>{" "}
          ({files} files) and it passed validation.
        </p>
      </div>

      {brand ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--tm-text-muted)]">
            Design system {brand.fromSite ? "pulled from the customer site" : "(defaults — site not reachable)"}
          </h3>
          <div className="flex flex-wrap items-center gap-4">
            <Swatch label="Primary" color={brand.primary} />
            <Swatch label="Accent" color={brand.accent} />
            {brand.fontFamily ? (
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--tm-text-muted)]">
                  Font
                </span>
                <span className="text-sm text-[var(--tm-text)]">{brand.fontFamily}</span>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="whitespace-pre-wrap rounded-sm border border-destructive/40 bg-[var(--tm-accent-soft)] px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-[var(--tm-border)] pt-6">
        <Button type="button" size="lg" onClick={activate} disabled={isPending}>
          {isPending ? "Activating…" : "Activate this domain"}
        </Button>
        <Link
          href="/studio"
          className="text-sm font-semibold text-[var(--tm-link)] underline-offset-4 hover:underline"
        >
          Create another
        </Link>
      </div>
      <p className="text-xs text-[var(--tm-text-muted)]">
        Activating switches the running harness to{" "}
        <code className="font-mono">{slug}</code>. Next, add the customer&apos;s real schema and data in{" "}
        <code className="font-mono">domains/{slug}/</code>, then run{" "}
        <code className="font-mono">pnpm domain:ingest</code>.
      </p>
    </div>
  );
}

function Swatch({ label, color }: { readonly label: string; readonly color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="size-8 rounded-sm border border-[var(--tm-border)]"
        style={{ backgroundColor: color }}
        aria-hidden
      />
      <div className="flex flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--tm-text-muted)]">
          {label}
        </span>
        <span className="font-mono text-xs text-[var(--tm-text)]">{color}</span>
      </div>
    </div>
  );
}

function SectionHeading({
  step,
  title,
  subtitle,
}: {
  readonly step: string;
  readonly title: string;
  readonly subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-sm bg-[var(--tm-blue)] text-xs font-bold text-white">
        {step}
      </span>
      <div className="flex flex-col">
        <h2 className="text-lg font-bold text-[var(--tm-text)]">{title}</h2>
        {subtitle ? <p className="text-sm text-[var(--tm-text-muted)]">{subtitle}</p> : null}
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  readonly label: string;
  readonly hint?: string;
  readonly children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-[var(--tm-text)]">{label}</span>
      {children}
      {hint ? <span className="text-xs text-[var(--tm-text-muted)]">{hint}</span> : null}
    </label>
  );
}
