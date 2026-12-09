import { ChapterBlock } from "@/components/story/chapter-block";
import { GlossaryList } from "@/components/story/glossary-list";
import { ScrollStory } from "@/components/story/scroll-story";
import { StoryEnding } from "@/components/story/story-ending";
import { TextLink } from "@/components/ui/text-link";
import { story } from "@/lib/story";

// The story: chapters with a diagram scroll past the sticky diagram; the
// glossary and sources follow as ordinary full-width sections. The page
// itself is a server component: only the scroll engine ships as client JS.
export default function StoryPage() {
  return (
    <main id="main" className="flex-1 px-gutter">
      <div className="mx-auto max-w-page pb-section">
        <ScrollStory>
          {story.map(
            (chapter, index) =>
              chapter.diagram && (
                <ChapterBlock
                  key={chapter.id}
                  chapter={chapter}
                  index={index}
                />
              ),
          )}
        </ScrollStory>

        <StoryEnding />
        <GlossaryList />
        {story.map(
          (chapter, index) =>
            !chapter.diagram && (
              <ChapterBlock key={chapter.id} chapter={chapter} index={index} />
            ),
        )}

        <p className="border-t border-rule pt-10">
          <TextLink href="/making-of">How this explainer was made</TextLink>
        </p>
      </div>
    </main>
  );
}
