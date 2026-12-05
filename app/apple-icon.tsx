import { ImageResponse } from "next/og";
import { colorTokens } from "@/lib/css-tokens";

// Home-screen icon (iOS wants a PNG): the same mark as app/icon.svg, drawn
// from the CSS tokens. iOS rounds the corners itself, so the square is full.

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const c = colorTokens();
  return new ImageResponse(
    <svg width={180} height={180} viewBox="0 0 32 32">
      <rect width={32} height={32} fill={c.ink} />
      <path
        d="M5 27Q7.5 15 18 13.5"
        fill="none"
        stroke={c.paper}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <circle cx={20.5} cy={12} r={7} fill={c.accent} />
    </svg>,
    size,
  );
}
