import { glossary, type GlossaryId } from "@/lib/glossary";

// The full glossary. The definition cards on underlined terms read the same
// entries and link here ("More in the glossary").
export function GlossaryList() {
  const ids = Object.keys(glossary) as GlossaryId[];

  return (
    <section
      aria-labelledby="glossary-title"
      className="border-t border-rule py-16"
    >
      <h2 id="glossary-title" className="text-display-lg font-semibold">
        Glossary
      </h2>
      <dl className="mt-10 grid max-w-measure gap-6">
        {ids.map((id) => {
          const entry = glossary[id];
          return (
            <div key={id} id={`glossary-${id}`} className="scroll-mt-8">
              <dt className="font-medium">
                {entry.term}
                {entry.aka && (
                  <span className="font-normal text-ink-muted">
                    {" "}
                    ({entry.aka})
                  </span>
                )}
              </dt>
              <dd className="mt-1 text-ink-muted">{entry.definition}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
