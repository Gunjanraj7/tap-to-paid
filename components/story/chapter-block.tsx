import { Quiz } from "@/components/interactive/quiz";
import { Replay } from "@/components/interactive/replay";
import { WhatIf } from "@/components/interactive/what-if";
import { TextLink } from "@/components/ui/text-link";
import { site } from "@/lib/site";
import { nodes, stepIndex, type Chapter, type DiagramState } from "@/lib/story";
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
// the sticky diagram beside them follows their scroll progress (or, for the
// replay and what-if, their player).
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
        <StepBlock
          index={stepIndex(chapter.id)}
          className={stepClass(chapter.diagram)}
        >
          {content}
        </StepBlock>
      ) : (
        <div className="py-16 md:py-24">{content}</div>
      )}
    </section>
  );
}

/** The parts only some kinds of chapter have. */
function ChapterExtras({ chapter }: { chapter: Chapter }) {
  switch (chapter.kind) {
    // On phones the header has no room for "Making of" next to the
    // reduce-motion switch, so the case study is offered here instead.
    case "hook":
      return (
        <p className="mt-6 max-w-measure text-ink-muted sm:hidden">
          {site.makingOfPrompt}{" "}
          <TextLink href="/making-of" className="text-ink">
            See how it was made
          </TextLink>
        </p>
      );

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
        <div className="mt-10 max-w-measure">
          <Replay />
        </div>
      );

    case "whatIf":
      return (
        <div className="max-w-measure">
          <WhatIf scenarios={chapter.scenarios} />
        </div>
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
          <div className="max-w-measure">
            <Quiz questions={chapter.quiz} />
          </div>
        </>
      );

    case "sources":
      return <SourcesList />;

    default:
      return null;
  }
}
