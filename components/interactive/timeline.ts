import type { Step } from "@/lib/story";

// A player timeline: steps laid end to end. Time is measured in "units";
// a step lasts one unit per packet hop (at least one), so the four-hop
// lookup gets four times as long as a one-hop debit and every hop plays at
// the same pace.

export type Segment = { step: Step; start: number; end: number };
export type Timeline = { segments: readonly Segment[]; total: number };

/** Seconds per unit at 1× speed. */
export const UNIT_SECONDS = 1.2;

export function buildTimeline(steps: readonly Step[]): Timeline {
  let t = 0;
  const segments = steps.map((step) => {
    const start = t;
    t += Math.max(1, step.diagram.hops.length);
    return { step, start, end: t };
  });
  return { segments, total: t };
}

/** Index of the segment playing at time `t` (the last one at the very end). */
export function segmentAt(timeline: Timeline, t: number): number {
  const i = timeline.segments.findIndex((s) => t < s.end);
  return i === -1 ? timeline.segments.length - 1 : i;
}

/**
 * The step's own 0–1 progress at time `t`. Its journey finishes at 85% of
 * the segment and holds, so each arrival (and badge) stays on screen for a
 * beat before the next step starts.
 */
export function segmentProgress(segment: Segment, t: number): number {
  const local = (t - segment.start) / (segment.end - segment.start);
  return Math.min(1, Math.max(0, local / 0.85));
}
