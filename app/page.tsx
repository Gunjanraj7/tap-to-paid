import { Fragment } from "react";
import { ChapterReading } from "@/components/story/chapter-reading";
import { GlossaryList } from "@/components/story/glossary-list";
import { TextLink } from "@/components/ui/text-link";
import { story } from "@/lib/story";

// Phase 2: a plain reading view of the final copy, straight from lib/story.ts,
// for content review. No diagram or animation yet (Phases 3–5).
export default function StoryPage() {
  return (
    <main className="flex-1 px-gutter">
      <div className="mx-auto max-w-page pt-10 pb-section">
        <p className="font-mono text-xs tracking-widest text-ink-muted uppercase">
          Reading view · Phase 2 of 8 ·{" "}
          <TextLink href="/making-of">Making-of</TextLink>
        </p>

        {story.map((chapter, index) => (
          <Fragment key={chapter.id}>
            {chapter.kind === "sources" && <GlossaryList />}
            <ChapterReading chapter={chapter} index={index} />
          </Fragment>
        ))}
      </div>
    </main>
  );
}
