import { nodes, type Hop, type NodeId } from "@/lib/story";
import {
  bentCurve,
  exitT,
  lengthTable,
  pointAt,
  reverse,
  shiftRight,
  subCurve,
  tAtFraction,
  type Curve,
  type LengthTable,
  type Point,
} from "./geometry";

/*
 * Where everything sits, in one coordinate space.
 *
 * The viewBox is 320 units wide because that is the content width of a 360px
 * phone (minus 20px gutters): on the smallest screen we support, one unit is
 * one CSS pixel, so an 11-unit label really is 11px. Larger screens only
 * scale it up. Positions are hand-placed rather than computed by a layout
 * algorithm: seven nodes don't need one, and hand placement lets labels,
 * badges and connectors be checked not to collide.
 */
export const VIEWBOX = { width: 320, height: 290 } as const;

export type TextAnchor = "start" | "middle" | "end";
export type Anchor = Point & { anchor: TextAnchor };

export type NodeLayout = {
  center: Point;
  /** Connectors stop this far from the centre, so they meet the glyph's edge. */
  clearance: number;
  label: Anchor;
  /** Where a status badge (Paid, Declined…) is pinned. */
  badge: Anchor;
  /** Where the packet sits when it rests on this node. */
  rest: Point;
};

export const layout: Record<NodeId, NodeLayout> = {
  you: {
    center: { x: 26, y: 66 },
    clearance: 18,
    label: { x: 26, y: 104, anchor: "middle" },
    badge: { x: 26, y: 124, anchor: "middle" },
    rest: { x: 26, y: 66 },
  },
  app: {
    center: { x: 74, y: 58 },
    clearance: 33,
    label: { x: 74, y: 104, anchor: "middle" },
    badge: { x: 74, y: 124, anchor: "middle" },
    // On the phone's screen: the hook's "glowing ₹20" sits in your hand.
    rest: { x: 74, y: 56 },
  },
  chaiwala: {
    center: { x: 258, y: 64 },
    clearance: 40,
    // The bank-to-stall connector runs straight down from the stall, so the
    // stall's label and badge sit to its left, out of the way.
    label: { x: 212, y: 68, anchor: "end" },
    badge: { x: 216, y: 88, anchor: "end" },
    rest: { x: 258, y: 64 },
  },
  network: {
    center: { x: 160, y: 148 },
    clearance: 30,
    // To the right of the hub: packets arrive at its other three sides,
    // and a label below would sit under every bank-to-network arrival.
    label: { x: 193, y: 145, anchor: "start" },
    badge: { x: 160, y: 104, anchor: "middle" },
    rest: { x: 160, y: 148 },
  },
  yourBank: {
    center: { x: 60, y: 220 },
    clearance: 31,
    label: { x: 60, y: 259, anchor: "middle" },
    // Badges go into the empty space between the banks, below the
    // network's connectors (RBI never shares a step with a badge).
    badge: { x: 100, y: 240, anchor: "start" },
    rest: { x: 60, y: 220 },
  },
  chaiwalaBank: {
    center: { x: 260, y: 220 },
    clearance: 31,
    label: { x: 260, y: 259, anchor: "middle" },
    badge: { x: 220, y: 240, anchor: "end" },
    rest: { x: 260, y: 220 },
  },
  rbi: {
    center: { x: 160, y: 244 },
    clearance: 24,
    label: { x: 160, y: 280, anchor: "middle" },
    badge: { x: 160, y: 210, anchor: "middle" },
    rest: { x: 160, y: 244 },
  },
};

/** Balance pills: your account lives at your bank, the chaiwala's at theirs. */
export const balanceLayout = {
  you: { at: "yourBank", pill: { x: 60, y: 275 }, deltaSide: "end" },
  chaiwala: {
    at: "chaiwalaBank",
    pill: { x: 260, y: 275 },
    deltaSide: "start",
  },
} as const satisfies Record<
  string,
  { at: NodeId; pill: Point; deltaSide: "start" | "end" }
>;

/** Top-left status line naming what the packet is carrying right now. */
export const captionAnchor: Point = { x: 8, y: 14 };

/** The scan chapter's decoded UPI ID, above the scan arc. */
export const calloutAnchor: Point = { x: 142, y: 15 };

/*
 * Connectors. Each is stored once, in one direction; a hop in the other
 * direction reverses it. `bend` pushes the midpoint sideways (positive = to
 * the left of a→b) so lines read as a hand-drawn map, not a circuit board.
 * `base` connectors are the map's faint "roads", drawn whenever both ends are
 * visible; the others only appear while a packet uses them.
 */
type Edge = { a: NodeId; b: NodeId; bend: number; base: boolean };

export const edges: readonly Edge[] = [
  { a: "app", b: "chaiwala", bend: 24, base: false }, // the scan, over the top
  { a: "app", b: "network", bend: 8, base: true },
  { a: "network", b: "yourBank", bend: 6, base: true },
  { a: "network", b: "chaiwalaBank", bend: -6, base: true },
  { a: "chaiwalaBank", b: "chaiwala", bend: -8, base: true }, // bows right, clear of the network label
  { a: "yourBank", b: "rbi", bend: -6, base: false },
  { a: "rbi", b: "chaiwalaBank", bend: -6, base: false },
];

/** The connector between two nodes, trimmed to the nodes' edges. */
export function edgeCurve(edge: Edge): Curve {
  const a = layout[edge.a];
  const b = layout[edge.b];
  const full = bentCurve(a.center, b.center, edge.bend);
  return subCurve(
    full,
    exitT(full, a.center, a.clearance, 0),
    exitT(full, b.center, b.clearance, 1),
  );
}

function findEdge(from: NodeId, to: NodeId): { edge: Edge; forward: boolean } {
  for (const edge of edges) {
    if (edge.a === from && edge.b === to) return { edge, forward: true };
    if (edge.a === to && edge.b === from) return { edge, forward: false };
  }
  // Thrown during render, so a hop with no drawn route fails the build.
  throw new Error(`Diagram: no connector between "${from}" and "${to}"`);
}

/** Two packets on the same road in opposite directions keep to their own lane. */
const LANE = 3.5;

/** The path each hop's packet travels, in order. */
export function hopCurves(hops: readonly Hop[]): Curve[] {
  const key = (a: NodeId, b: NodeId) => [a, b].sort().join("|");
  const directions = new Map<string, Set<string>>();
  for (const hop of hops) {
    const k = key(hop.from, hop.to);
    const set = directions.get(k) ?? new Set<string>();
    set.add(`${hop.from}>${hop.to}`);
    directions.set(k, set);
  }
  return hops.map((hop) => {
    const { edge, forward } = findEdge(hop.from, hop.to);
    const curve = forward ? edgeCurve(edge) : reverse(edgeCurve(edge));
    const twoWay = (directions.get(key(hop.from, hop.to))?.size ?? 0) > 1;
    return twoWay ? shiftRight(curve, LANE) : curve;
  });
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** In-out cubic, the same curve as --ease-in-out: a packet pulls away and settles. */
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/** A hop's path plus what's needed to travel it at even speed. */
export type Route = { curve: Curve; table: LengthTable };

export function routesFor(hops: readonly Hop[]): Route[] {
  return hopCurves(hops).map((curve) => ({ curve, table: lengthTable(curve) }));
}

/*
 * Timing. `progress` runs 0–1 across a whole step; its hops share that range
 * equally and play one after another. These are the only timing rules, used
 * by both the static diagram and the scroll-driven one.
 */

/** Which hop the packet is on (the last one once it has arrived). */
export function hopIndexAt(count: number, progress: number): number {
  return Math.min(
    count - 1,
    Math.max(0, Math.floor(clamp01(progress) * count)),
  );
}

/** How far along hop `i` the packet is: 0–1 of its length, eased. */
export function hopProgressAt(
  count: number,
  progress: number,
  i: number,
): number {
  return easeInOut(clamp01(clamp01(progress) * count - i));
}

export function packetPoint(routes: readonly Route[], progress: number): Point {
  const i = hopIndexAt(routes.length, progress);
  const route = routes[i];
  if (!route) return { x: 0, y: 0 };
  const s = hopProgressAt(routes.length, progress, i);
  return pointAt(route.curve, tAtFraction(route.table, s));
}

/*
 * Camera. Early steps show only the top row of nodes; rather than leave the
 * lower half of the frame empty, the picture is shifted down to centre what
 * is visible. It never shifts up, so the full map keeps its place.
 */
export function cameraOffset(visible: readonly NodeId[]): number {
  let top = Infinity;
  let bottom = -Infinity;
  for (const id of visible) {
    const n = layout[id];
    const balance = Object.values(balanceLayout).find((b) => b.at === id);
    top = Math.min(top, n.center.y - n.clearance);
    bottom = Math.max(
      bottom,
      n.center.y + n.clearance,
      n.label.y + (nodes[id].diagramSublabel ? 15 : 3),
      balance ? balance.pill.y + 9 : -Infinity,
    );
  }
  if (!Number.isFinite(top)) return 0;
  return Math.max(0, Math.round(VIEWBOX.height / 2 - (top + bottom) / 2));
}
