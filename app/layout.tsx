/**
 * Root layout. Loads the brand typefaces, wraps the tree in a single tooltip
 * provider, and pulls in the global theme tokens (globals.css). Page metadata
 * (title, description, favicon, OG image) is driven by the ACTIVE DOMAIN config
 * so the shell follows whichever domain is mounted. All routes render inside
 * this shell.
 */
import type { Metadata } from "next";
import { Geist_Mono, Montserrat } from "next/font/google";
import type { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import domain from "@/domain.config";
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
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000"}`),
  title: domain.name,
  description: domain.tagline,
  icons: { icon: domain.brand.favicon },
  openGraph: {
    title: domain.name,
    description: domain.tagline,
    images: [domain.brand.ogImage],
  },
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
