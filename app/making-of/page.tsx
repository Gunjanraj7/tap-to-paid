import type { Metadata } from "next";
import { Architecture } from "@/components/making-of/architecture";
import {
  CaseSection,
  PointList,
  Prose,
  SubHeading,
} from "@/components/making-of/case-section";
import { CodeBlock } from "@/components/making-of/code-block";
import { Filmstrip } from "@/components/making-of/filmstrip";
import { IllustrationLegend } from "@/components/making-of/illustration-legend";
import {
  chapterSnippet,
  scrollSnippet,
  transformSnippet,
} from "@/components/making-of/snippets";
import { Storyboard } from "@/components/making-of/storyboard";
import { TextLink } from "@/components/ui/text-link";
import { TokenSpecimen } from "@/components/ui/token-specimen";
import { glossary } from "@/lib/glossary";
import { sourceOrder } from "@/lib/sources";
import { steps, story } from "@/lib/story";

const description =
  "Case study: how Tap to Paid was fact-checked, storyboarded, designed and engineered.";

export const metadata: Metadata = {
  title: "Making of",
  description,
  openGraph: { title: "The making of Tap to Paid", description },
};

// The case-study order shared by every project in the portfolio series.
const sections = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "audience", label: "Audience" },
  { id: "process", label: "Process" },
  { id: "design", label: "Design" },
  { id: "engineering", label: "Engineering" },
  { id: "decisions", label: "Decisions & trade-offs" },
  { id: "next", label: "What I’d do next" },
] as const;

type SectionId = (typeof sections)[number]["id"];

function sectionProps(id: SectionId) {
  const index = sections.findIndex((s) => s.id === id);
  return { id, number: index + 1, eyebrow: sections[index]?.label ?? id };
}

// Counts come from the data, so the case study can't drift from the story.
const scenarioCount = story.reduce(
  (n, c) => n + (c.kind === "whatIf" ? c.scenarios.length : 0),
  0,
);
const facts = [
  { value: steps.length, label: "scroll steps" },
  { value: scenarioCount, label: "what-if failures" },
  { value: Object.keys(glossary).length, label: "glossary terms" },
  { value: sourceOrder.length, label: "NPCI and RBI sources" },
];

export default function MakingOfPage() {
  return (
    <main id="main" className="flex-1 px-gutter">
      <div className="mx-auto max-w-page pb-section">
        <header className="pt-16 pb-12 md:pt-24 md:pb-16">
          <p className="font-mono text-xs tracking-widest text-accent-ink uppercase">
            Case study
          </p>
          <h1 className="mt-6 max-w-[14ch] text-display-xl font-semibold">
            The making of Tap to Paid
          </h1>
          <p className="mt-8 max-w-measure text-lg">
            A scroll-driven story that follows one ₹20 chai payment from a
            phone, through two banks and the UPI network, and back to “Paid ✓”.
            This is how I fact-checked, designed and built it.
          </p>
          <dl className="mt-10 grid max-w-[48rem] gap-6 border-t border-rule pt-6 text-sm sm:grid-cols-3">
            <div className="grid gap-1">
              <dt className="font-mono text-xs text-ink-muted">Role</dt>
              <dd>Design and front-end engineering</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-mono text-xs text-ink-muted">Built with</dt>
              <dd>Next.js, TypeScript, Motion, SVG, Radix UI</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-mono text-xs text-ink-muted">Scope</dt>
              <dd>Front end only: no backend, no analytics</dd>
            </div>
          </dl>
          <p className="mt-10">
            <TextLink href="/">Read the story first</TextLink>
          </p>
        </header>

        <div className="lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-16">
          <nav
            aria-label="Case study sections"
            className="mb-12 border-t border-rule pt-6 lg:mb-0"
          >
            <ol className="grid gap-1 text-sm lg:sticky lg:top-8">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="flex min-h-11 items-baseline gap-3 py-2 underline decoration-transparent underline-offset-4 hover:text-accent-ink hover:decoration-accent-ink lg:min-h-0 lg:py-1"
                  >
                    <span className="font-mono text-xs text-ink-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="min-w-0">
            <CaseSection
              {...sectionProps("overview")}
              title="One payment, told as a story you scroll."
            >
              <Prose>
                <p>
                  Tap to Paid explains the few seconds between scanning a QR
                  code and seeing “Paid ✓”. As the reader scrolls, a ₹20 packet
                  travels between the five players in a sticky diagram, drawn
                  and timed by their scroll position.
                </p>
                <p>
                  After the main journey comes a slow-motion replay with a
                  timeline, a “what if it fails?” switcher, a glossary of
                  tap-to-open terms and a short quiz.
                </p>
              </Prose>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-ink/15 bg-ink/15 md:grid-cols-4">
                {facts.map(({ value, label }) => (
                  <div key={label} className="grid gap-1 bg-paper-deep p-5">
                    <dt className="order-2 text-sm text-ink-muted">{label}</dt>
                    <dd className="order-1 font-display text-display-lg font-semibold">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CaseSection>

            <CaseSection
              {...sectionProps("problem")}
              title="UPI is used by everyone, understood by few."
            >
              <Prose>
                <p>
                  Paying by UPI takes a scan and a PIN. Everything after that is
                  invisible, and the questions people actually ask are hard to
                  answer from the outside:
                </p>
              </Prose>
              <PointList
                items={[
                  {
                    lead: "Who checks my PIN?",
                    text: "Your bank. Not the app, and not the network.",
                  },
                  {
                    lead: "Did the money really move when it said “Paid”?",
                    text: "Your account was debited and the chaiwala’s was credited, but the banks only settle with each other later, in net amounts.",
                  },
                  {
                    lead: "What if it fails halfway?",
                    text: "The payment is completed or reversed automatically, within an outer limit set by the Reserve Bank of India.",
                  },
                ]}
              />
              <Prose>
                <p>
                  The official documents answer all of this, but they are
                  written for banks. The job was to turn them into something a
                  curious non-expert can follow on a phone.
                </p>
              </Prose>
            </CaseSection>

            <CaseSection
              {...sectionProps("audience")}
              title="Written for the person holding the phone."
            >
              <PointList
                items={[
                  {
                    lead: "Everyday UPI users.",
                    text: "Curious, not technical. They arrive from a link shared in a chat, on a phone. So the design starts at a 360px screen, the language stays plain and every technical term opens a definition card in place.",
                  },
                  {
                    lead: "Designers and engineers.",
                    text: "Reviewers who want to see how it is made: this page, and the source code.",
                  },
                ]}
              />
              <Prose>
                <p>
                  That set three constraints: assume no prior knowledge, work
                  one-handed on a small phone, and be accurate enough that
                  someone who works at a bank would nod along.
                </p>
              </Prose>
            </CaseSection>

            <CaseSection
              {...sectionProps("process")}
              title="Facts first, then frames, then motion."
            >
              <SubHeading>1. Check every claim</SubHeading>
              <Prose>
                <p>
                  Before drawing anything, I wrote the copy against primary
                  sources: NPCI’s UPI circular, its settlement process and
                  product FAQ, and the RBI’s rules for failed transactions.
                  Every claim is logged in the repository with its quote and
                  page number. Where the public documents didn’t settle a point,
                  I flagged it and recorded a decision instead of guessing.
                </p>
                <p>
                  That is also why the story quotes no usage statistics: none
                  was verified against a source, so none is shown.
                </p>
              </Prose>

              <SubHeading>2. Storyboard every step</SubHeading>
              <Prose>
                <p>
                  Each step is one frame: which players are on stage, what
                  travels, and where the balances stand. The storyboard below
                  isn’t a sketch. It is the real diagram, drawn from the same
                  data as the live story and frozen at the end of each step,
                  followed by the three failure frames from the what-if.
                </p>
              </Prose>
              <Storyboard />

              <SubHeading>3. Motion principles</SubHeading>
              <PointList
                wide
                items={[
                  {
                    lead: "Motion explains; it doesn’t decorate.",
                    text: "Only what travels moves: the packet, the line it draws and the balances it changes. Nothing loops forever.",
                  },
                  {
                    lead: "The reader holds the clock.",
                    text: "Scroll position is the timeline. Scroll back and everything plays in reverse. Native scrolling is never hijacked or slowed down.",
                  },
                  {
                    lead: "Easing that feels physical.",
                    text: "Each hop eases in and out, like an object setting off and arriving. Interface responses ease out quickly.",
                  },
                  {
                    lead: "Cheap to animate.",
                    text: "Only transform, opacity and SVG pathLength change. No layout property ever animates, so scrolling never triggers layout work.",
                  },
                  {
                    lead: "Never colour alone.",
                    text: "Each kind of packet has its own shape, and every status is an icon plus a word.",
                  },
                  {
                    lead: "Stills as well as motion.",
                    text: "The same code draws any step as a still. The storyboard uses that, and so does reduced motion: the diagram cross-fades between stills instead of moving.",
                  },
                ]}
              />
            </CaseSection>

            <CaseSection
              {...sectionProps("design")}
              title="Bold editorial: a magazine feature, not a dashboard."
            >
              <Prose>
                <p>
                  The look borrows from print features: warm paper, ink-black
                  type, huge serif headlines and one loud colour.
                </p>
              </Prose>

              <SubHeading>Type</SubHeading>
              <Prose>
                <p>
                  Fraunces for headlines, Inter for reading, IBM Plex Mono for
                  amounts and IDs. The deciding test was one character: ₹.
                  Several fonts on my shortlist (Instrument Serif, JetBrains
                  Mono, DM Mono) don’t include the rupee sign, and a fallback
                  glyph in the middle of “₹20” looks broken.
                </p>
                <p>
                  I also dropped a variable-font axis that added about 97 KB for
                  a barely visible change. All fonts together preload 188 KB.
                </p>
              </Prose>

              <SubHeading>Colour</SubHeading>
              <Prose>
                <p>
                  Electric orange for the packet and highlights, deep ink-blue
                  for the network. The orange is only 2.7:1 against the paper,
                  too faint for text, so it comes as two tokens: a bright one
                  for fills, always outlined in ink, and a darker one (5.2:1)
                  for text and thin lines.
                </p>
                <p>
                  A script reads the colours straight from the CSS and checks
                  all 20 text and graphic pairings against WCAG AA. Tailwind’s
                  default palette is switched off, so only these tokens can be
                  used.
                </p>
              </Prose>

              <SubHeading>Illustration system</SubHeading>
              <Prose>
                <p>
                  Flat, geometric shapes drawn in code: one for each player and
                  one for each kind of thing that travels. Every shape has an
                  ink outline, because the orange alone is too faint to be an
                  edge.
                </p>
              </Prose>
              <IllustrationLegend />

              <div className="mt-6">
                <TokenSpecimen />
              </div>
            </CaseSection>

            <CaseSection
              {...sectionProps("engineering")}
              title="One array drives the words and the pictures."
            >
              <SubHeading>Content as data</SubHeading>
              <Prose>
                <p>
                  The whole story lives in one typed array in{" "}
                  <code>lib/story.ts</code>. A chapter holds its copy and the
                  diagram state for its step: who is on stage, who is
                  highlighted, which hops the packet makes and how the balances
                  change. The text column and the diagram both read it, so
                  editing the story means editing data, not components.
                </p>
                <p>
                  TypeScript rejects an unknown glossary term, and a check at
                  build time fails if a diagram points at a player who isn’t on
                  stage.
                </p>
              </Prose>
              <CodeBlock
                label="A chapter in lib/story.ts"
                code={chapterSnippet}
              />
              <Architecture />

              <SubHeading>From scroll to animation</SubHeading>
              <Prose>
                <p>
                  Each step’s text block measures its own scroll progress with
                  Motion’s <code>useScroll</code>: 0 when its top crosses a
                  reading line, 1 when its bottom does. The line sits at 72% of
                  the screen height on phones, below the diagram panel, and at
                  55% on desktop. The active step is the last block past it.
                </p>
              </Prose>
              <CodeBlock
                label="Scroll progress per step"
                code={scrollSnippet}
              />
              <Prose>
                <p>
                  <code>useTransform</code> turns that progress into everything
                  on screen: how much of each line is drawn (SVG{" "}
                  <code>pathLength</code>), where the packet is, and the balance
                  counters. The packet travels by distance along each curve,
                  using a small arc-length table, so it always sits at the tip
                  of the line being drawn.
                </p>
              </Prose>
              <CodeBlock
                label="Progress to pathLength and position"
                code={transformSnippet}
              />
              <Filmstrip stepId="debit" />

              <SubHeading>Two speeds of change</SubHeading>
              <Prose>
                <p>
                  React re-renders only when something discrete changes: the
                  step, or which hop the packet is on. Between those moments,
                  Motion values write straight to the SVG, so a frame of
                  scrolling costs no React render.
                </p>
                <p>
                  The replay and what-if players use the same pipe. They turn
                  one time value into a step and its 0–1 progress, the same
                  input scroll provides, so one diagram serves both.
                </p>
              </Prose>

              <SubHeading>Accessibility</SubHeading>
              <PointList
                wide
                items={[
                  {
                    lead: "Reduce motion, two ways.",
                    text: "The story follows the system setting, and a switch in the header overrides it on any device. With it on, the diagram cross-fades between stills of each step, and the replay steps through them.",
                  },
                  {
                    lead: "Real text.",
                    text: "Every word of the story is DOM text, rendered on the server. Each diagram step has a written summary for screen readers.",
                  },
                  {
                    lead: "Keyboard first.",
                    text: "Glossary cards, the timeline, the what-if switcher and the quiz all work from the keyboard, with a visible focus ring. On phones, focused links scroll clear of the sticky diagram.",
                  },
                  {
                    lead: "Quiz answers are buttons, not radio buttons.",
                    text: "With radios, arrowing through the options would select, and reveal, each answer in turn.",
                  },
                  {
                    lead: "Feedback in words.",
                    text: "Status badges, quiz feedback and the player’s current step are icon plus text, and announced to screen readers without interrupting.",
                  },
                ]}
              />

              <SubHeading>Performance</SubHeading>
              <PointList
                wide
                items={[
                  {
                    lead: "Prerendered.",
                    text: "Both pages are static HTML. Only the scroll engine and the interactive pieces ship as client JavaScript.",
                  },
                  {
                    lead: "No React render per frame.",
                    text: "Motion values update the SVG directly, and only transform, opacity and pathLength change.",
                  },
                  {
                    lead: "A small font budget.",
                    text: "188 KB of preloaded fonts, measured, for three families: one serif axis was dropped to get there.",
                  },
                  {
                    lead: "Two runtime libraries.",
                    text: "Motion for animation and Radix for accessible controls. No animation timeline library, no smooth-scroll library, no 3D.",
                  },
                ]}
              />
            </CaseSection>

            <CaseSection
              {...sectionProps("decisions")}
              title="What I chose, and what it cost."
            >
              <PointList
                wide
                items={[
                  {
                    lead: "Motion over GSAP.",
                    text: "GSAP’s ScrollTrigger can do more, but this story needs one thing: scroll position mapped onto SVG. Motion does that with React hooks, without a second animation system to keep in sync with React.",
                  },
                  {
                    lead: "SVG over canvas.",
                    text: "The diagram is a few dozen shapes. SVG keeps them sharp at any size, styled with the same tokens and readable as text; canvas would need its own text rendering and accessibility layer.",
                  },
                  {
                    lead: "Hand-placed layout over automatic.",
                    text: "One 320 × 290 coordinate space, sized so one unit is one pixel on a 360px phone. Every label was placed by eye at that size, and bigger screens only scale up. The cost: adding a player means placing it by hand.",
                  },
                  {
                    lead: "Native scroll over scroll-jacking.",
                    text: "The reader’s scroll speed is never changed. Scroll only drives progress, so scrolling back reverses the animation for free, and trackpads, keyboards and screen readers all behave as normal.",
                  },
                  {
                    lead: "position: sticky over JavaScript pinning.",
                    text: "The diagram stays in normal flow and releases on its own at the glossary, with nothing measuring the page. On phones it is a panel at the top; on desktop, a column on the right.",
                  },
                  {
                    lead: "Stills over slower motion.",
                    text: "Reduced motion doesn’t just slow the packet down; it removes the travel. Each step shows its finished state, so the story stays complete without anything moving across the screen.",
                  },
                  {
                    lead: "A what-if switcher over extra scroll steps.",
                    text: "An early version made each failure its own scroll step. As a switcher, readers pick the failure they care about, and it replays the payment and breaks at the right moment.",
                  },
                  {
                    lead: "Accuracy over a bigger number.",
                    text: "A headline statistic would have been an easy hook. Without one I could check against a source, the page has none.",
                  },
                  {
                    lead: "The edge case, stated.",
                    text: "New UPI users get UPI LITE switched on at sign-up, with their consent, and small payments from it skip the PIN. The story follows a regular payment and says so in one sourced sentence.",
                  },
                ]}
              />
            </CaseSection>

            <CaseSection
              {...sectionProps("next")}
              title="Where it could go from here."
            >
              <PointList
                items={[
                  {
                    lead: "Test with real readers.",
                    text: "Watch non-technical people use it on mid-range phones, and fix wherever they get lost.",
                  },
                  {
                    lead: "Hindi and other Indian languages.",
                    text: "The copy is already data, so a translation is mostly a new data file, plus fonts that cover each script.",
                  },
                  {
                    lead: "Settlement at scale.",
                    text: "Animate many payments netting into one transfer between banks: the part of UPI people find most surprising.",
                  },
                  {
                    lead: "Dark mode.",
                    text: "The colours are semantic tokens, so a dark theme is a new set of values, checked by the same contrast script.",
                  },
                ]}
              />
            </CaseSection>

            <section
              aria-labelledby="see-it"
              className="border-t border-rule pt-12 md:pt-16"
            >
              <h2 id="see-it" className="text-display-md font-medium">
                Now see it move.
              </h2>
              <p className="mt-6 text-lg">
                <TextLink href="/">Read the story</TextLink>
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
