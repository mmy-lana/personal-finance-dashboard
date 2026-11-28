import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";

import { Providers } from "./providers";
import "./globals.css";

/**
 * Two families, self-hosted by `next/font` at build time — no CDN request, so the
 * CSP `font-src 'self'` policy in `next.config.ts` stays true.
 *
 * - Instrument Sans: the working face. Neutral, slightly narrow, tabular figures,
 *   so currency columns line up.
 * - Newsreader: the statement face. It sets page titles, section titles and the
 *   headline figures — a document voice for a document-shaped app.
 */
const sans = Instrument_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const display = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://personal-finance-dashboard-hazel-alpha.vercel.app";

const DESCRIPTION =
  "A personal finance statement you can edit: monthly KPIs, income vs expense, category breakdown, budgets by month and a searchable ledger.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FinFlow · Personal Finance Statement",
    template: "%s · FinFlow",
  },
  description: DESCRIPTION,
  applicationName: "FinFlow",
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "FinFlow",
    locale: "en_US",
    url: "/",
    title: "FinFlow · Personal Finance Statement",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: "FinFlow · Personal Finance Statement",
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
