import { Fraunces, IBM_Plex_Mono, Inter } from "next/font/google";

// All three families were checked to contain the ₹ glyph (U+20B9). Several
// popular alternatives (Instrument Serif, JetBrains Mono, DM Mono) do not,
// and "₹20" would silently render in a fallback font.

export const fontDisplay = Fraunces({
  // ₹ sits in Google's latin-ext subset, and the hero shows "₹20" above the
  // fold, so latin-ext is preloaded here to avoid a late font swap.
  subsets: ["latin", "latin-ext"],
  // opsz lets letterforms adapt to huge headline sizes (the browser picks it
  // from font-size automatically). Measured cost: the two preloaded files are
  // 67 KB with weight only, 123 KB with opsz, 220 KB with opsz + SOFT, so the
  // SOFT axis was dropped as not worth ~97 KB. Weight comes free (variable).
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

export const fontSans = Inter({
  // Only latin is preloaded; latin-ext (incl. ₹) still loads on demand.
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const fontMono = IBM_Plex_Mono({
  subsets: ["latin"],
  // Not a variable font on Google Fonts, so weights must be listed.
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});
