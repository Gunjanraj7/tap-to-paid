import { CircleX, Clock } from "lucide-react";
import { Diagram } from "@/components/diagram/diagram";
import {
  getChapter,
  nodes,
  type Chapter,
  type DiagramState,
  type Scenario,
} from "@/lib/story";
import { RichText } from "./rich-text";
import { SourcesList } from "./sources-list";

type ChapterReadingProps = {
  chapter: Chapter;
  index: number;
};

// Phase 2 reading view: every chapter as plain, real DOM text so the copy can
// be reviewed at 360px and desktop. Phase 4 replaces the layout with the
// sticky scrollytelling version; the data stays the same.
export function ChapterReading({ chapter, index }: ChapterReadingProps) {
  const headingId = `chapter-${chapter.id}`;
  const Heading = chapter.kind === "hook" ? "h1" : "h2";

  return (
    <section
      aria-labelledby={headingId}
      className="border-t border-rule py-16 first:border-t-0 md:py-24"
    >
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

      {chapter.diagram && (
        <StepFigure id={`diagram-${chapter.id}`} state={chapter.diagram} />
      )}

      {chapter.kind === "cast" && (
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
      )}

      {chapter.kind === "replay" && (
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
      )}

      {chapter.kind === "whatIf" && (
        <div className="mt-10 grid max-w-measure gap-10">
          {chapter.scenarios.map((scenario) => (
            <ScenarioReading key={scenario.id} scenario={scenario} />
          ))}
        </div>
      )}

      {chapter.kind === "recap" && (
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
      )}

      {chapter.kind === "sources" && <SourcesList />}
    </section>
  );
}

// Until Phase 4 makes the diagram sticky, each step shows its static
// diagram inline, with the step summary as a visible caption. The SVG is
// labelled by that caption rather than repeating it in aria-label, so a
// screen reader hears it once.
function StepFigure({ id, state }: { id: string; state: DiagramState }) {
  const captionId = `${id}-caption`;
  return (
    <figure className="mt-10 max-w-[34rem]">
      <Diagram state={state} labelledBy={captionId} />
      <figcaption id={captionId} className="mt-4 text-sm text-ink-muted">
        {state.summary}
      </figcaption>
    </figure>
  );
}

function ScenarioReading({ scenario }: { scenario: Scenario }) {
  // Icon + text, never colour alone, for the outcome.
  const Icon = scenario.outcome === "declined" ? CircleX : Clock;
  const outcomeText =
    scenario.outcome === "declined" ? "Declined" : "Pending, then reversed";
  const tone = scenario.outcome === "declined" ? "text-danger" : "text-pending";

  return (
    <article aria-labelledby={`scenario-${scenario.id}`}>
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
      <div className="mt-4 grid gap-4">
        {scenario.body.map((paragraph, i) => (
          <p key={i}>
            <RichText paragraph={paragraph} />
          </p>
        ))}
      </div>
      <StepFigure id={`diagram-${scenario.id}`} state={scenario.diagram} />
    </article>
  );
}
