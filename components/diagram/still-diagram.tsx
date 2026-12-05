import { AnimatePresence, motion } from "motion/react";
import { duration, ease } from "@/lib/motion";
import type { Step } from "@/lib/story";
import { Diagram } from "./diagram";

// No "use client": like LiveDiagram, this is only rendered by the client
// scroll engine.

/*
 * The diagram in reduced-motion mode: each step's finished state as a
 * still, cross-fading (opacity only) when the step changes. Nothing travels
 * or draws itself, but every still shows who acted, which way things went
 * and where the money is, so the story stays complete. The replay and
 * what-if players drive it too: playing steps through the stills.
 */
export function StillDiagram({
  step,
  className = "",
}: {
  step: Step;
  className?: string;
}) {
  return (
    // One accessible image for the current step; the fading layers inside
    // are hidden, so a cross-fade never reads two summaries.
    <div
      role="img"
      aria-label={step.diagram.summary}
      className={`grid grid-cols-1 grid-rows-1 ${className}`}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={step.id}
          aria-hidden="true"
          className="col-start-1 row-start-1 min-h-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          <Diagram state={step.diagram} className="h-full" />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
