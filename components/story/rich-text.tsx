import { GlossaryTerm } from "@/components/interactive/glossary-term";
import type { Paragraph } from "@/lib/story";

type RichTextProps = {
  paragraph: Paragraph;
};

// Renders one paragraph of story copy: plain text, glossary terms (with a
// definition card) and monospace IDs.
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
          <GlossaryTerm key={i} id={inline.id}>
            {inline.text}
          </GlossaryTerm>
        );
      })}
    </>
  );
}
