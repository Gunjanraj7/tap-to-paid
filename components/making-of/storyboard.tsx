import { Diagram } from "@/components/diagram/diagram";
import { story, steps, type DiagramState } from "@/lib/story";

type Frame = {
  key: string;
  number: string;
  label: string;
  diagram: DiagramState;
};

// Every scroll step, then each what-if failure, read straight from
// lib/story.ts: the storyboard is the real data drawn as stills, so it can't
// drift from the story.
const frames: Frame[] = [
  ...steps.map((step, i) => ({
    key: step.id,
    number: String(i + 1).padStart(2, "0"),
    label: step.navLabel,
    diagram: step.diagram,
  })),
  ...story.flatMap((chapter) =>
    chapter.kind === "whatIf"
      ? chapter.scenarios.map((scenario, i) => ({
          key: scenario.id,
          number: `W${i + 1}`,
          label: `What if: ${scenario.label}`,
          diagram: scenario.diagram,
        }))
      : [],
  ),
];

export const storyboardFrameCount = frames.length;

export function Storyboard() {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {frames.map((frame) => {
        const captionId = `frame-${frame.key}`;
        return (
          <li key={frame.key}>
            <figure className="grid h-full grid-rows-[auto_1fr] gap-3 rounded-card border border-ink/15 bg-paper-deep p-4">
              <Diagram state={frame.diagram} labelledBy={captionId} />
              <figcaption
                id={captionId}
                className="grid content-start gap-1 text-sm"
              >
                <span className="font-mono text-xs text-accent-ink">
                  {frame.number} · {frame.label}
                </span>
                <span className="text-ink-muted">{frame.diagram.summary}</span>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ol>
  );
}
