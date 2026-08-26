import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { AppShell } from "@/components/organisms/AppShell";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FinFlow · Personal Finance Dashboard",
  description:
    "Modern personal finance dashboard comparing income vs expense — KPIs, trends, category breakdowns and recent activity.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
