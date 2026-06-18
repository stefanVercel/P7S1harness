/**
 * Domain Studio — a no-code front door to the harness template.
 *
 * Instead of running `pnpm domain:new` and hand-editing files, you describe a
 * customer (name, website, user groups, logo) and the studio scaffolds a real,
 * validated `domains/<slug>/` pack, pulling the design system from the
 * customer's site. One click then activates it as the running harness.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { StudioForm } from "./_components/studio-form";

export const metadata: Metadata = {
  title: "Domain Studio — spin up a customer harness",
  description:
    "Describe a customer and their user groups, pull their design system from a URL, and scaffold a ready-to-use domain on the harness template.",
};

export default function StudioPage() {
  return (
    <main className="min-h-screen bg-[var(--tm-body-bg)]">
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-10 sm:px-6 sm:py-14">
        <header className="flex flex-col gap-3">
          <Link
            href="/"
            className="text-xs font-bold uppercase tracking-wide text-[var(--tm-link)] underline-offset-4 hover:underline"
          >
            ← Back to harness
          </Link>
          <h1 className="text-pretty text-3xl font-bold text-[var(--tm-text)] sm:text-4xl">
            Domain Studio
          </h1>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-[var(--tm-text-muted)]">
            Spin up a new customer harness from the template. Tell us who the customer is, name
            their user groups, drop in a logo, and link their website — we&apos;ll copy the design
            system and scaffold a ready-to-use domain you can activate in one click.
          </p>
        </header>

        <section className="rounded-sm border border-[var(--tm-border)] bg-[var(--tm-box-bg)] p-5 shadow-[var(--tm-shadow-sm)] sm:p-8">
          <StudioForm />
        </section>
      </div>
    </main>
  );
}
