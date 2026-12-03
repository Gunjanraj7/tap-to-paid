import type { Metadata } from "next";
import { TextLink } from "@/components/ui/text-link";
import { TokenSpecimen } from "@/components/ui/token-specimen";

export const metadata: Metadata = {
  title: "Making of",
};

// Shared case-study order across the portfolio series (SPEC §6).
const sections = [
  "Overview",
  "Problem",
  "Audience",
  "Process",
  "Design",
  "Engineering",
  "Decisions & trade-offs",
  "What I’d do next",
] as const;

// Phase 1 placeholder. Filled in during Phase 6.
export default function MakingOfPage() {
  return (
    <main className="flex-1 px-gutter py-section">
      <div className="mx-auto max-w-page">
        <p className="font-mono text-xs tracking-widest text-accent-ink uppercase">
          Case study · Placeholder
        </p>
        <h1 className="mt-6 max-w-[14ch] text-display-xl font-semibold">
          The making of Tap to Paid
        </h1>
        <p className="mt-8 max-w-measure text-lg text-ink-muted">
          How this explainer was storyboarded, designed and engineered. The full
          case study arrives in Phase 6.
        </p>

        <h2 className="mt-16 text-display-md font-medium">Planned sections</h2>
        <ol className="mt-6 grid max-w-measure gap-3">
          {sections.map((title, index) => (
            <li
              key={title}
              className="flex items-baseline gap-4 border-t border-rule pt-3"
            >
              <span className="font-mono text-xs text-ink-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{title}</span>
            </li>
          ))}
        </ol>

        <p className="mt-16">
          <TextLink href="/">Back to the story</TextLink>
        </p>

        {/* Live design tokens; becomes part of the "Design" section in Phase 6. */}
        <div className="mt-section">
          <TokenSpecimen />
        </div>
      </div>
    </main>
  );
}
