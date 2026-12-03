import type { Paragraph } from "@/lib/story";

type RichTextProps = {
  paragraph: Paragraph;
};

// Renders one paragraph of story copy. Glossary terms are plain anchor links
// to the glossary list for now; Phase 5 swaps them for tap/hover popovers.
export function RichText({ paragraph }: RichTextProps) {
  return (
    <>
      {paragraph.map((inline, i) => {
        if (typeof inline === "string") return inline;
        if (inline.kind === "mono") {
          return (
            <code key={i} className="font-mono text-[0.92em] break-all">
              {inline.text}
            </code>
          );
        }
        return (
          <a
            key={i}
            href={`#glossary-${inline.id}`}
            className="underline decoration-ink-muted decoration-dotted decoration-2 underline-offset-4 hover:decoration-accent-ink"
          >
            {inline.text}
          </a>
        );
      })}
    </>
  );
}
