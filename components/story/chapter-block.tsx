import { CircleX, Clock } from "lucide-react";
import type { ReactNode } from "react";
import {
  getChapter,
  nodes,
  stepIndex,
  type Chapter,
  type DiagramState,
  type Scenario,
  type StepId,
} from "@/lib/story";
import { RichText } from "./rich-text";
import { StepBlock } from "./scroll-story";
import { SourcesList } from "./sources-list";

type ChapterBlockProps = {
  chapter: Chapter;
  index: number;
};

/*
 * Scroll room per step. A step whose packet travels gets most of a screen of
 * scrolling to play it; a still step only needs room to read. Text sits at
 * the top of its block, so it is already on screen when the step becomes
 * active and the diagram changes.
 */
const MOVING_STEP = "min-h-[85svh] pt-14 pb-20 lg:min-h-svh lg:pt-24";
const STILL_STEP = "pt-14 pb-20 lg:pt-24 lg:pb-32";

function stepClass(diagram: DiagramState) {
  return diagram.hops.length > 0 ? MOVING_STEP : STILL_STEP;
}

// One chapter as real DOM text. Chapters with a diagram are scroll steps:
// the sticky diagram beside them follows their scroll progress. The what-if
// chapter is several steps: its intro, then one per scenario.
export function ChapterBlock({ chapter, index }: ChapterBlockProps) {
  const headingId = `chapter-${chapter.id}`;
  const Heading = chapter.kind === "hook" ? "h1" : "h2";

  const content = (
    <>
      <p className="font-mono text-xs tracking-widest text-accent-ink uppercase">
        {String(index).padStart(2, "0")} · {chapter.navLabel}
      </p>
      <Heading
        id={headingId}
        className={`mt-4 max-w-[18ch] font-semibold ${
          chapter.kind === "hook" ? "text-display-xl" : "text-display-lg"
        }`}
      >
        {chapter.title}
      </Heading>

      <div className="mt-8 grid max-w-measure gap-5 text-lg">
        {chapter.body.map((paragraph, i) => (
          <p key={i}>
            <RichText paragraph={paragraph} />
          </p>
        ))}
      </div>

      <ChapterExtras chapter={chapter} />
    </>
  );

  return (
    <section
      aria-labelledby={headingId}
      className="border-t border-rule first:border-t-0"
    >
      {chapter.diagram ? (
        <Step id={chapter.id} className={stepClass(chapter.diagram)}>
          {content}
        </Step>
      ) : (
        <div className="py-16 md:py-24">{content}</div>
      )}

      {chapter.kind === "whatIf" &&
        chapter.scenarios.map((scenario) => (
          <Step
            key={scenario.id}
            id={scenario.id}
            className={stepClass(scenario.diagram)}
          >
            <ScenarioText scenario={scenario} />
          </Step>
        ))}
    </section>
  );
}

function Step({
  id,
  className,
  children,
}: {
  id: StepId;
  className: string;
  children: ReactNode;
}) {
  return (
    <StepBlock index={stepIndex(id)} className={className}>
      {children}
    </StepBlock>
  );
}

/** The parts only some kinds of chapter have. */
function ChapterExtras({ chapter }: { chapter: Chapter }) {
  switch (chapter.kind) {
    case "cast":
      return (
        <dl className="mt-10 grid max-w-measure gap-6">
          {chapter.cast.map(({ node, role }) => (
            <div key={node} className="grid gap-1">
              <dt className="font-display text-display-md font-medium">
                {nodes[node].label}
              </dt>
              <dd className="text-ink-muted">
                <RichText paragraph={role} />
              </dd>
            </div>
          ))}
        </dl>
      );

    case "replay":
      return (
        <ol className="mt-10 flex max-w-measure flex-wrap gap-2">
          {chapter.steps.map((id, i) => (
            <li
              key={id}
              className="rounded-pill border border-ink/20 px-3 py-1 font-mono text-xs"
            >
              {i + 1}. {getChapter(id).navLabel}
            </li>
          ))}
        </ol>
      );

    case "recap":
      return (
        <>
          <ol className="mt-10 grid max-w-measure list-decimal gap-3 pl-6">
            {chapter.steps.map((step, i) => (
              <li key={i}>
                <RichText paragraph={step} />
              </li>
            ))}
          </ol>
          <h3 className="mt-14 text-display-md font-medium">Mini quiz</h3>
          <div className="mt-6 grid max-w-measure gap-4">
            {chapter.quiz.map((q) => (
              // Native <details>: keyboard operable with no JS. Phase 5 makes
              // the quiz interactive with instant feedback.
              <details
                key={q.id}
                className="rounded-card border border-ink/15 bg-paper-deep p-5"
              >
                <summary className="cursor-pointer font-medium">
                  {q.question}
                </summary>
                <ul className="mt-4 grid gap-2 text-ink-muted">
                  {q.options.map((o) => (
                    <li key={o.id}>
                      {o.id === q.answer ? (
                        <strong className="text-ink">{o.text} (correct)</strong>
                      ) : (
                        o.text
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-4">
                  <RichText paragraph={q.explanation} />
                </p>
              </details>
            ))}
          </div>
        </>
      );

    case "sources":
      return <SourcesList />;

    default:
      return null;
  }
}

function ScenarioText({ scenario }: { scenario: Scenario }) {
  // Icon + text, never colour alone, for the outcome.
  const Icon = scenario.outcome === "declined" ? CircleX : Clock;
  const outcomeText =
    scenario.outcome === "declined" ? "Declined" : "Pending, then reversed";
  const tone = scenario.outcome === "declined" ? "text-danger" : "text-pending";

  return (
    <article
      aria-labelledby={`scenario-${scenario.id}`}
      className="max-w-measure"
    >
      <p className="font-mono text-xs tracking-widest text-ink-muted uppercase">
        {scenario.label}
      </p>
      <h3
        id={`scenario-${scenario.id}`}
        className="mt-2 text-display-md font-medium"
      >
        {scenario.title}
      </h3>
      <p className={`mt-3 flex items-center gap-2 font-medium ${tone}`}>
        <Icon aria-hidden="true" className="size-5" />
        {outcomeText}
      </p>
      <div className="mt-4 grid gap-4 text-lg">
        {scenario.body.map((paragraph, i) => (
          <p key={i}>
            <RichText paragraph={paragraph} />
          </p>
        ))}
      </div>
    </article>
  );
}
