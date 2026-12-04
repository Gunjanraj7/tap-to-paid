// JS mirrors of the motion tokens in app/globals.css. Motion takes easing as
// cubic-bézier arrays, not CSS strings, so the values are repeated here;
// keep the two in step.

type Bezier = [number, number, number, number];

export const ease = {
  /** --ease-out: UI responses. */
  out: [0.22, 1, 0.36, 1] as Bezier,
  /** --ease-in-out: A→B travel. */
  inOut: [0.65, 0, 0.35, 1] as Bezier,
  /** --ease-emphasized: big entrances. */
  emphasized: [0.16, 1, 0.3, 1] as Bezier,
};

/** Seconds, mirroring --duration-fast/base/slow. */
export const duration = { fast: 0.15, base: 0.3, slow: 0.6 };
