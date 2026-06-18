/**
 * Root layout. Loads the P7S1 brand typefaces, wraps the tree in a single
 * tooltip provider, and pulls in the global theme tokens (globals.css). All
 * routes render inside this shell.
 */
import type { Metadata } from "next";
import { Geist_Mono, Montserrat } from "next/font/google";
import type { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import "./globals.css";

// Montserrat — a geometric sans that reads as the ProSiebenSat.1 brand voice.
// Exposed as --font-source-sans (mapped to --font-sans in globals.css) so the
// existing token wiring stays intact.
const sans = Montserrat({
  variable: "--font-source-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ProSiebenSat.1 Intelligence Harness",
  description:
    "One agent, three teams: a ProSiebenSat.1 media-intelligence harness with a Neon + filesystem semantic layer, dual answer modes, and savable media plans, dashboards, and editorial drafts.",
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html className={cn(sans.variable, mono.variable)} lang="en">
      <body>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
