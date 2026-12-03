import { TextLink } from "@/components/ui/text-link";
import { TokenSpecimen } from "@/components/ui/token-specimen";

// Phase 1 placeholder. The scroll story replaces this in Phase 4; until then
// the page doubles as a check that fonts and tokens render correctly.
export default function StoryPage() {
  return (
    <main className="flex-1 px-gutter">
      <div className="mx-auto max-w-page">
        <section aria-labelledby="hero-title" className="py-section">
          <p className="font-mono text-xs tracking-widest text-accent-ink uppercase">
            Placeholder · Phase 1 of 8
          </p>
          <h1
            id="hero-title"
            className="mt-6 max-w-[11ch] text-display-2xl font-semibold"
          >
            ₹20. Paid. What just happened?
          </h1>
          {/* Extra space at larger sizes: the 0.9 leading of display-2xl lets
              descenders (j, p) hang below the line box. */}
          <p className="mt-8 max-w-measure text-lg text-ink-muted md:mt-14">
            The scroll-driven story lives here from Phase 4. For now, this page
            shows the design tokens so the fonts and colours can be checked.
          </p>
          <p className="mt-6">
            <TextLink href="/making-of">Read the making-of</TextLink>
          </p>
        </section>

        <div className="pb-section">
          <TokenSpecimen />
        </div>
      </div>
    </main>
  );
}
