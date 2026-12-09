"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/components/motion/motion-preference";

/*
 * The closing picture: the ₹20 coin arriving at the end of its line, with
 * the "Paid ✓" it earned. Decorative (the heading says the same), so it is
 * hidden from screen readers.
 *
 * It plays once, when it scrolls into view: the line draws itself
 * (pathLength), then the coin lands (transform + opacity). With reduced
 * motion it is simply there, in its final state.
 */
const LINE = "M 12 148 Q 40 60 150 62";
const EASE = [0.16, 1, 0.3, 1] as const; // --ease-emphasized

export function EndingMark({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const timing = (delay: number, duration: number) =>
    reduced ? { duration: 0 } : { delay, duration, ease: EASE };

  return (
    <motion.svg
      viewBox="0 0 240 170"
      aria-hidden="true"
      className={className}
      initial="before"
      whileInView="after"
      viewport={{ once: true, amount: 0.6 }}
    >
      <motion.path
        d={LINE}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        className="stroke-paper"
        variants={{
          before: { pathLength: 0, opacity: 0.6 },
          after: { pathLength: 1, opacity: 0.6, transition: timing(0, 0.9) },
        }}
      />
      <motion.g
        variants={{
          before: { opacity: 0, scale: 0.6 },
          after: { opacity: 1, scale: 1, transition: timing(0.7, 0.6) },
        }}
      >
        <circle
          cx={180}
          cy={62}
          r={52}
          className="fill-accent"
          opacity={0.25}
        />
        <circle
          cx={180}
          cy={62}
          r={36}
          strokeWidth={3}
          className="fill-accent stroke-paper"
        />
        <text
          x={180}
          y={62}
          dy="0.35em"
          textAnchor="middle"
          fontSize={22}
          fontWeight={600}
          className="fill-ink font-mono"
        >
          ₹20
        </text>
      </motion.g>
      <motion.g
        variants={{
          before: { opacity: 0, y: 8 },
          after: { opacity: 1, y: 0, transition: timing(1.1, 0.5) },
        }}
      >
        <rect
          x={132}
          y={124}
          width={96}
          height={32}
          rx={16}
          strokeWidth={2}
          className="fill-ink stroke-paper"
        />
        {/* The tick is drawn, not typed: the body font has no ✓ glyph of
            its own, and a fallback font would look out of place. */}
        <text
          x={170}
          y={140}
          dy="0.35em"
          textAnchor="middle"
          fontSize={15}
          className="fill-paper font-sans"
        >
          Paid
        </text>
        <path
          d="M 194 140 l 4.5 4.5 l 9 -9"
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-paper"
        />
      </motion.g>
    </motion.svg>
  );
}
