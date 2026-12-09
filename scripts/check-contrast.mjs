// WCAG 2.x contrast check for the colour tokens in app/globals.css.
// Reads the hex values straight from the stylesheet, so tokens and checks
// can't drift apart. Exits non-zero if any pairing fails.
//
// Text pairs need 4.5:1 (AA, normal text). Graphic pairs need 3:1
// (WCAG 1.4.11 non-text contrast: diagram lines, focus rings, icons).

import { readFileSync } from "node:fs";

const css = readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);

const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map(
    ([, name, hex]) => [name, hex],
  ),
);

const TEXT = 4.5;
const GRAPHIC = 3;

/** @type {Array<[fg: string, bg: string, min: number, use: string]>} */
const pairs = [
  ["ink", "paper", TEXT, "body text"],
  ["ink", "paper-deep", TEXT, "body text on panels"],
  ["ink-muted", "paper", TEXT, "secondary text"],
  ["ink-muted", "paper-deep", TEXT, "secondary text on panels"],
  ["accent-ink", "paper", TEXT, "orange text, links on hover"],
  ["accent-ink", "paper-deep", TEXT, "orange text on panels"],
  ["network", "paper", TEXT, "network labels"],
  ["network", "paper-deep", TEXT, "network labels on panels"],
  ["success", "paper", TEXT, "success message"],
  ["success", "paper-deep", TEXT, "success message on panels"],
  ["danger", "paper", TEXT, "failure message"],
  ["danger", "paper-deep", TEXT, "failure message on panels"],
  ["pending", "paper", TEXT, "pending message"],
  ["pending", "paper-deep", TEXT, "pending message on panels"],
  ["ink", "accent", TEXT, "ink text on the orange packet"],
  ["paper", "ink", TEXT, "inverse text"],
  ["accent", "ink", GRAPHIC, "orange packet on ink"],
  ["accent", "ink", TEXT, "orange text and focus ring on the ink ending panel"],
  ["network", "accent", GRAPHIC, "focus ring on orange"],
  ["network", "paper", GRAPHIC, "focus ring on paper"],
  ["paper", "network", GRAPHIC, "hub marks on the network node"],
];

function luminance(hex) {
  const channels = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const [r, g, b] = channels.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

let failures = 0;

for (const [fg, bg, min, use] of pairs) {
  if (!tokens[fg] || !tokens[bg]) {
    console.error(`MISSING  token --color-${tokens[fg] ? bg : fg}`);
    failures += 1;
    continue;
  }
  const r = ratio(tokens[fg], tokens[bg]);
  const ok = r >= min;
  if (!ok) failures += 1;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${r.toFixed(2).padStart(5)} (min ${min})  ${fg} on ${bg}: ${use}`,
  );
}

console.log(
  "\nNote: bright `accent` on `paper` is ~2.7:1 by design. It is only used as a fill\n" +
    "paired with ink text or an ink outline, never alone as text or a thin line.",
);

process.exit(failures === 0 ? 0 : 1);
