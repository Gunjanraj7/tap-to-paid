import { formatRupees, type BadgeKind } from "@/lib/story";
import type { Anchor, TextAnchor } from "./layout";
import type { Point } from "./geometry";

// Text drawn on the diagram. Sizes are in viewBox units, which equal CSS
// pixels on a 360px phone (see layout.ts), so nothing here goes below 10.

const MONO_SIZE = 10;
/** IBM Plex Mono advances every glyph by 0.6em, so widths can be computed. */
const monoWidth = (text: string, size = MONO_SIZE) => text.length * size * 0.6;

/** Left edge of a box of `width` placed at an anchor. */
const boxLeft = (x: number, width: number, anchor: TextAnchor) =>
  anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;

export function NodeLabel({
  at,
  label,
  sublabel,
  active,
}: {
  at: Anchor;
  label: string;
  sublabel?: string;
  active: boolean;
}) {
  // Active vs inactive is weight + colour together, and the glyph also dims,
  // so the highlight doesn't rely on colour alone.
  return (
    <text
      x={at.x}
      y={at.y}
      textAnchor={at.anchor}
      fontSize={11}
      fontWeight={active ? 600 : 500}
      className={active ? "fill-ink" : "fill-ink-muted"}
    >
      {label}
      {sublabel && (
        <tspan
          x={at.x}
          dy={12}
          fontSize={10}
          fontWeight={400}
          className="fill-ink-muted"
        >
          {sublabel}
        </tspan>
      )}
    </text>
  );
}

/** Shape of a balance pill, shared with the live (ticking) version. */
export function balanceGeometry(
  at: Point,
  value: number,
  deltaSide: "start" | "end",
) {
  // Width from the value's text: ₹1,240 and ₹1,220 are the same width in a
  // monospace font, so a ticking counter never makes the pill jump.
  const width = monoWidth(formatRupees(value)) + 14;
  const height = 17;
  return {
    rect: {
      x: at.x - width / 2,
      y: at.y - height / 2,
      width,
      height,
      rx: height / 2,
    },
    deltaX: deltaSide === "end" ? at.x + width / 2 + 5 : at.x - width / 2 - 5,
    // Sits outside the pill: on its end side it starts there, and vice versa.
    deltaAnchor: (deltaSide === "end" ? "start" : "end") as TextAnchor,
  };
}

/** "−₹20" / "+₹20". The sign carries the meaning; colour only reinforces it. */
export function deltaLabel(delta: number) {
  return {
    text: `${delta < 0 ? "−" : "+"}${formatRupees(Math.abs(delta))}`,
    className: `font-mono ${delta < 0 ? "fill-accent-ink" : "fill-success"}`,
  };
}

export const PILL_RECT_CLASS = "fill-paper-deep stroke-ink";
export const PILL_TEXT = {
  dy: "0.35em",
  textAnchor: "middle",
  fontSize: MONO_SIZE,
  className: "fill-ink font-mono",
} as const;
export const DELTA_TEXT = {
  dy: "0.35em",
  fontSize: MONO_SIZE,
  fontWeight: 500,
} as const;

export function BalancePill({
  at,
  value,
  delta,
  deltaSide,
}: {
  at: Point;
  value: number;
  delta: number;
  deltaSide: "start" | "end";
}) {
  const g = balanceGeometry(at, value, deltaSide);
  const d = delta === 0 ? null : deltaLabel(delta);
  return (
    <g>
      <rect {...g.rect} className={PILL_RECT_CLASS} strokeWidth={1} />
      <text x={at.x} y={at.y} {...PILL_TEXT}>
        {formatRupees(value)}
      </text>
      {d && (
        <text
          x={g.deltaX}
          y={at.y}
          textAnchor={g.deltaAnchor}
          {...DELTA_TEXT}
          className={d.className}
        >
          {d.text}
        </text>
      )}
    </g>
  );
}

const badgeTone: Record<BadgeKind, { stroke: string; fill: string }> = {
  paid: { stroke: "stroke-success", fill: "fill-success" },
  declined: { stroke: "stroke-danger", fill: "fill-danger" },
  pending: { stroke: "stroke-pending", fill: "fill-pending" },
};

/** 10×10 icons, centred on (0, 0): the shape alone tells the states apart. */
const badgeIcon: Record<BadgeKind, string> = {
  paid: "M-2.5 0.2l1.8 1.8l3.4 -3.8", // tick
  declined: "M-2.2 -2.2l4.4 4.4M2.2 -2.2l-4.4 4.4", // cross
  pending: "M0 -2.8V0l2 1.6", // clock hands
};

export function StatusBadge({
  at,
  kind,
  text,
}: {
  at: Anchor;
  kind: BadgeKind;
  text: string;
}) {
  const tone = badgeTone[kind];
  const pad = 7;
  const icon = 11;
  const gap = 4;
  const height = 19;
  const width = pad + icon + gap + monoWidth(text) + pad;
  const left = boxLeft(at.x, width, at.anchor);
  const top = at.y - height / 2;

  return (
    <g>
      <rect
        x={left}
        y={top}
        width={width}
        height={height}
        rx={height / 2}
        className={`fill-paper ${tone.stroke}`}
        strokeWidth={1.5}
      />
      <g
        transform={`translate(${left + pad + icon / 2} ${at.y})`}
        className={`fill-none ${tone.stroke}`}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle r={5} />
        <path d={badgeIcon[kind]} />
      </g>
      <text
        x={left + pad + icon + gap}
        y={at.y}
        dy="0.35em"
        fontSize={MONO_SIZE}
        fontWeight={500}
        className={`font-mono ${tone.fill}`}
      >
        {text}
      </text>
    </g>
  );
}

/** A dark chip: the decoded content of the QR code. */
export function Callout({ at, text }: { at: Point; text: string }) {
  const width = monoWidth(text) + 16;
  const height = 19;
  return (
    <g>
      <rect
        x={at.x - width / 2}
        y={at.y - height / 2}
        width={width}
        height={height}
        rx={4}
        className="fill-ink"
      />
      <text
        x={at.x}
        y={at.y}
        dy="0.35em"
        textAnchor="middle"
        fontSize={MONO_SIZE}
        className="fill-paper font-mono"
      >
        {text}
      </text>
    </g>
  );
}

/** Status line: what the packet is carrying on the current hop. */
export function Caption({ at, text }: { at: Point; text: string }) {
  return (
    <g>
      <circle
        cx={at.x + 3.5}
        cy={at.y}
        r={3.5}
        className="fill-accent stroke-ink"
        strokeWidth={1}
      />
      <text
        x={at.x + 12}
        y={at.y}
        dy="0.35em"
        fontSize={MONO_SIZE}
        fontWeight={500}
        letterSpacing="0.04em"
        className="fill-ink font-mono"
      >
        {text}
      </text>
    </g>
  );
}
