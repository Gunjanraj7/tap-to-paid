import type { Metadata } from "next";
import { MotionPreference } from "@/components/motion/motion-preference";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteHeader } from "@/components/ui/site-header";
import { fontDisplay, fontMono, fontSans } from "@/lib/fonts";
import { site } from "@/lib/site";
import "./globals.css";

// Absolute URLs for link previews. Vercel sets the production domain at
// build time; locally, previews point at the dev server.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = productionHost
  ? `https://${productionHost}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name}: ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
    title: site.name,
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <MotionPreference>{children}</MotionPreference>
        <SiteFooter />
      </body>
    </html>
  );
}
