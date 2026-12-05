"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  type MotionValue,
} from "motion/react";
import {
  createContext,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { LiveDiagram } from "@/components/diagram/live-diagram";
import { StillDiagram } from "@/components/diagram/still-diagram";
import { useReducedMotion } from "@/components/motion/motion-preference";
import { steps, type Step } from "@/lib/story";

/*
 * The scroll engine.
 *
 * Each step's text block measures its own scroll progress with Motion's
 * useScroll: 0 when the block's top reaches the "reading line", 1 when its
 * bottom does. The active step is the last block whose top has crossed the
 * line. The page scrolls natively the whole time: nothing here listens to
 * wheel or touch events or changes scroll speed.
 */

/**
 * The reading line, as a fraction of viewport height. On phones the diagram
 * covers the top ~46% of the screen, so the line sits in the middle of the
 * text area left below it; on desktop the text has the full height.
 */
const READING_LINE = { phone: 0.72, desktop: 0.55 };
const DESKTOP_QUERY = "(min-width: 64rem)"; // Tailwind's lg breakpoint

/**
 * Raw block progress → animation playhead. The packet waits a moment after
 * a step arrives, and finishes at 70% of the block, so the end state (Paid,
 * Declined…) stays on screen while the reader finishes the paragraph.
 */
const playhead = (raw: number) => Math.min(1, Math.max(0, (raw - 0.08) / 0.62));

type StoryScroll = {
  line: number;
  report: (index: number, progress: number) => void;
};

const StoryScrollContext = createContext<StoryScroll | null>(null);

/** Index of the step currently beside the diagram. */
const ActiveStepContext = createContext(0);

/**
 * An interactive piece (the replay, the what-if) can take over the diagram
 * while its own step is active: it supplies the step to draw and its own
 * time-based progress in place of scroll progress.
 */
export type DiagramOverride = { step: Step; progress: MotionValue<number> };
type SetOverride = (owner: number, override: DiagramOverride | null) => void;
const OverrideContext = createContext<SetOverride>(() => {});

export const useActiveStep = () => use(ActiveStepContext);
export const useDiagramOverride = () => use(OverrideContext);

export function ScrollStory({ children }: { children: ReactNode }) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const rawProgress = useRef<number[]>([]);
  // A light spring smooths wheel "steps" into continuous motion without
  // feeling laggy; it follows scroll, it never drives it.
  const progress = useSpring(0, {
    stiffness: 300,
    damping: 40,
    restDelta: 0.0005,
  });

  const report = useCallback(
    (index: number, value: number) => {
      rawProgress.current[index] = value;
      let next = 0;
      rawProgress.current.forEach((v, i) => {
        if (v > 0) next = i;
      });
      const p = playhead(rawProgress.current[next] ?? 0);
      if (next !== activeRef.current) {
        activeRef.current = next;
        setActive(next);
        // A new step starts from its own position: jump, so the spring
        // doesn't play the new step's journey backwards from 1 to 0.
        progress.jump(p);
      } else {
        progress.set(p);
      }
    },
    [progress],
  );

  const context = useMemo(
    () => ({
      line: isDesktop ? READING_LINE.desktop : READING_LINE.phone,
      report,
    }),
    [isDesktop, report],
  );

  // One slot per step: every player registers on page load, and each must
  // keep its own picture ready for when its step becomes active.
  const [overrides, setOverrides] = useState<
    Readonly<Partial<Record<number, DiagramOverride>>>
  >({});
  const setOverride = useCallback<SetOverride>((owner, next) => {
    setOverrides((prev) => {
      if (next) return { ...prev, [owner]: next };
      if (!(owner in prev)) return prev;
      const rest = { ...prev };
      delete rest[owner];
      return rest;
    });
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: overall } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const step = steps[active] ?? steps[0];
  if (!step) throw new Error("ScrollStory: the story has no steps");
  // Only the active step's piece may drive the diagram.
  const taken = overrides[active] ?? null;

  return (
    <StoryScrollContext value={context}>
      <ActiveStepContext value={active}>
        <OverrideContext value={setOverride}>
          <div
            ref={containerRef}
            data-scroll-story
            className="lg:grid lg:grid-cols-2 lg:gap-x-gutter xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]"
          >
            {/* Sticky diagram: top of the screen on phones, right column on
              desktop. position: sticky keeps it in normal flow, so it
              releases by itself when the story ends. On phones the panel
              is at least 20.5rem tall: on a 640px screen that keeps the
              diagram's 11px labels above 10px. Keep in step with the
              scroll-padding rule in globals.css. */}
            <div className="sticky top-0 z-10 -mx-gutter border-b border-rule bg-paper px-gutter lg:col-start-2 lg:row-start-1 lg:mx-0 lg:h-svh lg:self-start lg:border-b-0 lg:px-0">
              <div className="flex h-[max(46svh,20.5rem)] max-h-[26rem] flex-col pt-3 pb-2 lg:h-full lg:max-h-none lg:justify-center lg:py-10">
                <StepMeter
                  index={active}
                  label={
                    taken
                      ? `${step.navLabel} · ${taken.step.navLabel}`
                      : step.navLabel
                  }
                  overall={overall}
                />
                {/* Reduced motion: stills that cross-fade per step, in place
                      of the packet travelling with scroll. */}
                {reduced ? (
                  <StillDiagram
                    step={taken?.step ?? step}
                    // The 320/290 aspect is the diagram's viewBox.
                    className="min-h-0 w-full flex-1 lg:aspect-[320/290] lg:h-auto lg:max-h-[calc(100svh-9rem)] lg:flex-none"
                  />
                ) : (
                  <LiveDiagram
                    step={taken?.step ?? step}
                    progress={taken?.progress ?? progress}
                    // A new source of progress starts its scene fresh.
                    scene={taken ? `player-${active}` : "scroll"}
                    className="min-h-0 w-full flex-1 lg:h-auto lg:max-h-[calc(100svh-9rem)] lg:flex-none"
                  />
                )}
              </div>
            </div>

            <div className="lg:col-start-1 lg:row-start-1">{children}</div>
          </div>
        </OverrideContext>
      </ActiveStepContext>
    </StoryScrollContext>
  );
}

/** One step's text. Reports its scroll progress to the story. */
export function StepBlock({
  index,
  className = "",
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) {
  const story = use(StoryScrollContext);
  const ref = useRef<HTMLDivElement>(null);
  const line = story?.line ?? READING_LINE.desktop;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`start ${line}`, `end ${line}`],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) =>
    story?.report(index, v),
  );

  return (
    <div ref={ref} data-step={index} className={className}>
      {children}
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

// Where you are in the story. Hidden from screen readers: the chapter
// headings already say the same thing, in the text itself.
function StepMeter({
  index,
  label,
  overall,
}: {
  index: number;
  label: string;
  overall: MotionValue<number>;
}) {
  return (
    <div aria-hidden="true" className="mb-2 lg:mb-6">
      <div className="flex items-baseline justify-between gap-4 font-mono text-xs text-ink-muted">
        <span className="shrink-0">
          {pad(index + 1)} / {pad(steps.length)}
        </span>
        <span className="truncate text-ink">{label}</span>
      </div>
      <div className="mt-2 h-0.5 overflow-hidden bg-rule">
        <motion.div
          className="h-full origin-left bg-accent-ink"
          style={{ scaleX: overall }}
        />
      </div>
    </div>
  );
}

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    // The server can't know the screen size; phone first.
    () => false,
  );
}
