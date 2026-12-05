import { readFileSync } from "node:fs";
import { join } from "node:path";

// Build-time only (generated images): reads the colour tokens from
// app/globals.css, the single source of truth, the same way
// `npm run check:contrast` does. Never import this from client code.

const NAMES = [
  "paper",
  "paper-deep",
  "ink",
  "ink-muted",
  "rule",
  "accent",
  "accent-ink",
  "network",
] as const;

export type ColorToken = (typeof NAMES)[number];

export function colorTokens(): Record<ColorToken, string> {
  const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
  const found = new Map(
    [...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map(
      ([, name, hex]) => [name, hex] as const,
    ),
  );
  return Object.fromEntries(
    NAMES.map((name) => {
      const hex = found.get(name);
      if (!hex) throw new Error(`app/globals.css: no --color-${name}`);
      return [name, hex];
    }),
  ) as Record<ColorToken, string>;
}
