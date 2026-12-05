import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { colorTokens } from "@/lib/css-tokens";
import { site } from "@/lib/site";

// The link preview for every page (1200×630), generated at build time.
// Same tokens and fonts as the site; no logos, only the ₹20 packet on its
// way along a network line.

export const alt =
  "Tap to Paid: what really happens in the few seconds after you pay ₹20 for chai. An orange ₹20 coin travels along a blue network line.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "assets/fonts");
const [fraunces, inter] = await Promise.all([
  readFile(join(fontDir, "Fraunces-SemiBold-subset.ttf")),
  readFile(join(fontDir, "Inter-Regular-subset.ttf")),
]);

// The coin's centre, and the line it travels: drawn solid up to the coin
// and dashed beyond it, like a hop in the story's diagram.
const COIN = { x: 960, y: 250, r: 104 };

export default function OpengraphImage() {
  const c = colorTokens();

  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "64px 72px",
        background: c.paper,
        color: c.ink,
        fontFamily: "Inter",
      }}
    >
      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <path
          d={`M 790 650 Q 800 360 ${COIN.x} ${COIN.y}`}
          fill="none"
          stroke={c.network}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path
          d={`M ${COIN.x} ${COIN.y} Q 1120 150 1230 40`}
          fill="none"
          stroke={c.network}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray="4 22"
          opacity={0.6}
        />
        <circle
          cx={COIN.x}
          cy={COIN.y}
          r={COIN.r + 44}
          fill={c.accent}
          opacity={0.28}
        />
        <circle
          cx={COIN.x}
          cy={COIN.y}
          r={COIN.r}
          fill={c.accent}
          stroke={c.ink}
          strokeWidth={8}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          top: COIN.y - COIN.r,
          left: COIN.x - COIN.r,
          width: COIN.r * 2,
          height: COIN.r * 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Fraunces",
          fontSize: 84,
          letterSpacing: -2,
        }}
      >
        ₹20
      </div>

      <div
        style={{
          display: "flex",
          fontSize: 24,
          letterSpacing: 4,
          color: c["accent-ink"],
          textTransform: "uppercase",
        }}
      >
        An interactive explainer
      </div>

      <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
        <div
          style={{
            fontFamily: "Fraunces",
            fontSize: 132,
            lineHeight: 0.95,
            letterSpacing: -4,
          }}
        >
          Tap to Paid
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 36,
            lineHeight: 1.3,
            color: c["ink-muted"],
          }}
        >
          {site.tagline}
        </div>
      </div>

      <div style={{ display: "flex", fontSize: 20, color: c["ink-muted"] }}>
        {site.disclaimer}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: fraunces, weight: 600, style: "normal" },
        { name: "Inter", data: inter, weight: 400, style: "normal" },
      ],
    },
  );
}
