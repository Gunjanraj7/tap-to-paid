"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { Slider, ToggleGroup } from "radix-ui";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useActiveStep,
  useDiagramOverride,
} from "@/components/story/scroll-story";
import { Button, buttonStyles } from "@/components/ui/button";
import type { Step } from "@/lib/story";
import {
  UNIT_SECONDS,
  buildTimeline,
  segmentAt,
  segmentProgress,
} from "./timeline";

const SPEEDS = [0.25, 1] as const;
type Speed = (typeof SPEEDS)[number];

type PlayerProps = {
  /** Index of the scroll step whose diagram this player drives. */
  owner: number;
  steps: readonly Step[];
  /** Accessible name for the whole player. */
  label: string;
  /** Show the final frame until played (the what-if shows the break). */
  startAtEnd?: boolean;
  /** Start playing on mount (after the reader picked something). */
  autoPlay?: boolean;
};

/*
 * A timeline player that drives the sticky diagram. Time is one Motion value
 * animated linearly; dragging the slider or clicking a step just sets it.
 * The diagram reads the current step's own 0–1 progress from that time, the
 * same input scroll gives it, so the diagram can't tell who's driving.
 */
export function Player({
  owner,
  steps,
  label,
  startAtEnd = false,
  autoPlay = false,
}: PlayerProps) {
  const timeline = useMemo(() => buildTimeline(steps), [steps]);
  const time = useMotionValue(startAtEnd ? timeline.total : 0);
  // React state copy of time, for the slider and labels. Only this small
  // control re-renders per frame; the diagram reads the Motion value.
  const [now, setNow] = useState(() => time.get());
  useMotionValueEvent(time, "change", setNow);

  const [speed, setSpeed] = useState<Speed>(1);
  const [playing, setPlaying] = useState(false);
  const controls = useRef<AnimationPlaybackControls | null>(null);

  const index = segmentAt(timeline, now);
  const segment = timeline.segments[index];
  // Progress of the segment React has rendered. Past its end it clamps to 1,
  // so at a boundary the old step shows its end state, never a glitch.
  const progress = useTransform(time, (t) =>
    segment ? segmentProgress(segment, t) : 0,
  );

  const stop = useCallback(() => {
    controls.current?.stop();
    controls.current = null;
    setPlaying(false);
  }, []);

  const play = useCallback(
    (atSpeed: Speed) => {
      controls.current?.stop();
      const from = time.get() >= timeline.total ? 0 : time.get();
      time.set(from);
      controls.current = animate(time, timeline.total, {
        duration: ((timeline.total - from) * UNIT_SECONDS) / atSpeed,
        ease: "linear",
        onComplete: () => {
          controls.current = null;
          setPlaying(false);
        },
      });
      setPlaying(true);
    },
    [time, timeline.total],
  );

  const seek = (t: number) => {
    stop();
    time.set(t);
  };

  // Hand the diagram the current step whenever it changes.
  const setOverride = useDiagramOverride();
  useEffect(() => {
    if (segment) setOverride(owner, { step: segment.step, progress });
  }, [owner, segment, progress, setOverride]);
  useEffect(() => () => setOverride(owner, null), [owner, setOverride]);

  // Scrolling away pauses: nothing animates off screen.
  const isActive = useActiveStep() === owner;
  useEffect(() => {
    if (!isActive && controls.current) stop();
  }, [isActive, stop]);

  const autoPlayed = useRef(false);
  useEffect(() => {
    if (autoPlay && !autoPlayed.current) {
      autoPlayed.current = true;
      play(1);
    }
    return () => controls.current?.stop();
  }, [autoPlay, play]);

  const ended = now >= timeline.total;
  const speedLabelId = useId();
  const stepText = segment
    ? `Step ${index + 1} of ${timeline.segments.length}: ${segment.step.navLabel}`
    : "";

  return (
    <div
      role="group"
      aria-label={label}
      className="grid gap-4 rounded-card border border-ink/15 bg-paper-deep p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="primary"
          onClick={() => (playing ? stop() : play(speed))}
        >
          {playing ? (
            <Pause aria-hidden="true" className="size-4" />
          ) : ended ? (
            <RotateCcw aria-hidden="true" className="size-4" />
          ) : (
            <Play aria-hidden="true" className="size-4" />
          )}
          {playing ? "Pause" : ended ? "Play again" : "Play"}
        </Button>

        <div className="flex items-center gap-2">
          <span id={speedLabelId} className="font-mono text-xs text-ink-muted">
            Speed
          </span>
          <ToggleGroup.Root
            type="single"
            value={String(speed)}
            onValueChange={(value) => {
              const next = SPEEDS.find((s) => String(s) === value);
              // Radix lets a single toggle be switched off; ignore that.
              if (!next) return;
              setSpeed(next);
              if (playing) play(next);
            }}
            aria-labelledby={speedLabelId}
            className="flex gap-1"
          >
            {SPEEDS.map((s) => (
              <ToggleGroup.Item
                key={s}
                value={String(s)}
                className={buttonStyles.toggle}
              >
                {s}×
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
        </div>
      </div>

      <Slider.Root
        min={0}
        max={timeline.total}
        // Fine enough for smooth dragging; Shift+arrow / Page keys move 10×.
        step={0.05}
        value={[now]}
        onValueChange={([value]) => value !== undefined && seek(value)}
        className="relative flex h-11 w-full touch-none items-center select-none"
      >
        <Slider.Track className="relative h-1.5 grow overflow-hidden rounded-pill bg-rule">
          <Slider.Range className="absolute h-full bg-network" />
          {/* Gaps between steps, so the timeline reads as segments. */}
          {timeline.segments.slice(1).map((s) => (
            <span
              key={s.step.id}
              className="absolute top-0 h-full w-0.5 bg-paper-deep"
              style={{ left: `${(s.start / timeline.total) * 100}%` }}
            />
          ))}
        </Slider.Track>
        <Slider.Thumb
          aria-label="Timeline"
          aria-valuetext={stepText}
          className="block size-6 rounded-pill border-2 border-ink bg-accent"
        />
      </Slider.Root>

      {/* Announced while playing; while dragging, the slider's own value
          text already says the same. */}
      <p
        aria-live={playing ? "polite" : "off"}
        className="font-mono text-xs text-ink-muted"
      >
        {stepText}
      </p>

      <ol className="flex flex-wrap gap-2" aria-label="Steps">
        {timeline.segments.map((s, i) => {
          const current = i === index;
          return (
            <li key={s.step.id}>
              <button
                type="button"
                aria-current={current ? "step" : undefined}
                onClick={() => seek(s.start)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-pill border px-3 font-mono text-xs ${
                  current
                    ? "border-ink bg-ink text-paper"
                    : "border-ink-muted bg-paper text-ink hover:bg-paper-deep"
                }`}
              >
                {/* Shape as well as colour marks the current step. */}
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-pill ${current ? "bg-accent" : "bg-transparent"}`}
                />
                {i + 1}. {s.step.navLabel}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
