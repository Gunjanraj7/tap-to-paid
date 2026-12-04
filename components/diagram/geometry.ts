// Pure curve maths for the diagram. No React, no DOM: the static diagram and
// the Phase 4 scroll engine both call these, so a packet drawn at progress 0.4
// sits at the same spot whether it was rendered on the server or animated.

export type Point = { x: number; y: number };

/**
 * Quadratic Bézier. Every connector is one of these: one control point is
 * enough for a gentle bend, and its maths stays small enough to read.
 */
export type Curve = { p0: Point; c: Point; p1: Point };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function pointAt({ p0, c, p1 }: Curve, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
    y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
  };
}

/** Direction of travel at t (not normalised). */
export function tangentAt({ p0, c, p1 }: Curve, t: number): Point {
  return {
    x: 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p1.x - c.x),
    y: 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p1.y - c.y),
  };
}

export function angleAt(curve: Curve, t: number): number {
  const { x, y } = tangentAt(curve, t);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

/**
 * The piece of a curve between t0 and t1, as a curve of its own. Used to stop
 * connectors at a node's edge instead of its centre.
 */
export function subCurve(curve: Curve, t0: number, t1: number): Curve {
  const start = pointAt(curve, t0);
  const d = tangentAt(curve, t0);
  // The new control point keeps the start tangent: C' = B(t0) + (t1−t0)/2·B'(t0).
  const k = (t1 - t0) / 2;
  return {
    p0: start,
    c: { x: start.x + k * d.x, y: start.y + k * d.y },
    p1: pointAt(curve, t1),
  };
}

/**
 * A curve from a to b whose midpoint is pushed `bend` units sideways
 * (positive = to the left of the direction a→b, in screen coordinates).
 */
export function bentCurve(a: Point, b: Point, bend: number): Curve {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  // A quadratic's midpoint travels half as far as its control point.
  const offset = bend * 2;
  return {
    p0: a,
    c: {
      x: lerp(a.x, b.x, 0.5) + (dy / len) * offset,
      y: lerp(a.y, b.y, 0.5) - (dx / len) * offset,
    },
    p1: b,
  };
}

export function reverse({ p0, c, p1 }: Curve): Curve {
  return { p0: p1, c, p1: p0 };
}

/** Shift a whole curve sideways, to the right of its direction of travel. */
export function shiftRight(curve: Curve, amount: number): Curve {
  const dx = curve.p1.x - curve.p0.x;
  const dy = curve.p1.y - curve.p0.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * amount;
  const ny = (dx / len) * amount;
  const move = (p: Point) => ({ x: p.x + nx, y: p.y + ny });
  return { p0: move(curve.p0), c: move(curve.c), p1: move(curve.p1) };
}

/**
 * The t at which the curve leaves a circle around `center`, searching from
 * `fromEnd` (0 = leaving the start node, 1 = arriving at the end node).
 * Bisection is plenty: 20 steps is well under a hundredth of a pixel here.
 */
export function exitT(
  curve: Curve,
  center: Point,
  radius: number,
  fromEnd: 0 | 1,
): number {
  const inside = (t: number) => {
    const p = pointAt(curve, t);
    return Math.hypot(p.x - center.x, p.y - center.y) < radius;
  };
  let lo: number = fromEnd; // inside the circle
  let hi: number = 1 - fromEnd; // outside
  if (!inside(lo) || inside(hi)) return lo;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (inside(mid)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** SVG path data for a curve. Rounded so server and client markup match. */
export function toPathData({ p0, c, p1 }: Curve): string {
  const r = (n: number) => Math.round(n * 100) / 100;
  return `M${r(p0.x)} ${r(p0.y)}Q${r(c.x)} ${r(c.y)} ${r(p1.x)} ${r(p1.y)}`;
}

export function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/*
 * Even-speed travel. A Bézier's t is not distance: on a bent curve the packet
 * would bunch up at the bend, and drift away from the route being drawn
 * behind it (SVG pathLength is measured in distance). So travel is measured
 * in distance too, via a small table of cumulative lengths.
 */
const SAMPLES = 32;

/** Cumulative length at t = 0, 1/32, … 1. */
export type LengthTable = readonly number[];

export function lengthTable(curve: Curve): LengthTable {
  const table = [0];
  let prev = curve.p0;
  let total = 0;
  for (let i = 1; i <= SAMPLES; i++) {
    const p = pointAt(curve, i / SAMPLES);
    total += Math.hypot(p.x - prev.x, p.y - prev.y);
    table.push(total);
    prev = p;
  }
  return table;
}

/** The t that lies a `fraction` (0–1) of the way along the curve's length. */
export function tAtFraction(table: LengthTable, fraction: number): number {
  const total = table[SAMPLES] ?? 0;
  const target = Math.min(1, Math.max(0, fraction)) * total;
  let i = 1;
  while (i < SAMPLES && (table[i] ?? 0) < target) i++;
  const before = table[i - 1] ?? 0;
  const after = table[i] ?? before;
  const within = after > before ? (target - before) / (after - before) : 0;
  return (i - 1 + within) / SAMPLES;
}
