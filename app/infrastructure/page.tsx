// The "/infrastructure" narrative: numbered chapters assembled in reading order,
// all sourced from the canonical copy in `lib/infra-story.ts`.
import { AppHeader } from "@/components/tm/app-header";
import { InfraHero } from "@/components/infra/hero";
import { OutcomesBand } from "@/components/infra/outcomes";
import { ShiftSection } from "@/components/infra/shift";
import { FdiMappingSection } from "@/components/infra/fdi-mapping";
import { GlobalInfraSection } from "@/components/infra/global-infra";
import { SecuritySection } from "@/components/infra/security";
import { DxSection } from "@/components/infra/dx";
import { SelfDrivingSection } from "@/components/infra/self-driving";
import { NextClosing } from "@/components/infra/next-closing";
import "./infrastructure.css";

export const metadata = {
  title: "P7S1 Harness — infrastructure for the next decade",
  description:
    "From self-managed origins to Next.js on Vercel: how framework-defined, secure, self-driving infrastructure builds the perfect global setup from ProSiebenSat.1's own code.",
};

export default function InfrastructurePage() {
  return (
    <div className="ix flex min-h-dvh flex-col bg-[var(--tm-box-bg)] text-[var(--tm-text)]">
      <AppHeader />
      <main className="flex-1">
        <InfraHero />
        <OutcomesBand />
        {/* The numbered chapters share one continuous red thread on a single
            white canvas — the narrative spine of the page. */}
        <div className="border-t border-[var(--tm-border)] bg-[var(--tm-box-bg)]">
          <ShiftSection />
          <FdiMappingSection />
          <GlobalInfraSection />
          <SecuritySection />
          <DxSection />
          <SelfDrivingSection />
        </div>
        <NextClosing />
      </main>
    </div>
  );
}
