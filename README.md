# Tap to Paid

**What really happens in the few seconds after you pay ₹20 for chai.**

A scroll-driven interactive story that follows one ₹20 UPI payment from your phone, through two banks and the UPI network, and back to a “Paid ✓” screen.

**Live:** [tap-to-paid.vercel.app](https://tap-to-paid.vercel.app) · **Case study:** [tap-to-paid.vercel.app/making-of](https://tap-to-paid.vercel.app/making-of)

![The ₹20 packet travelling through the diagram as the reader scrolls: the app asks the network who it is paying, the PIN goes to your bank, and ₹20 leaves your account.](docs/media/journey.gif)

## What it is

- **Scroll-driven journey.** A ₹20 “packet” travels between five players in a sticky diagram. Its position is tied to scroll: scroll back and everything reverses.
- **Slow-motion replay.** Play, pause, 0.25× or 1× speed, drag the timeline, or jump to a step.
- **“What if…?” switcher.** Wrong PIN, not enough balance, or a bank that doesn’t respond: the payment replays and breaks at the right point, with what happens next.
- **Glossary cards.** Every technical term opens a short definition in place, by tap, click, keyboard or hover.
- **Ticking balances and a quiz.** Counters move with the money; three questions check the key ideas.
- **An ending, not a dead end.** A closing panel to share the story (the phone’s share sheet, or copy the link), go back to the start, or read how it was made.

![Three phone screens: the name lookup travelling to the chaiwala’s bank, both sides notified after payment, and a pending payment in the what-if.](docs/media/phone-steps.png)

![Desktop: the story text on the left, the sticky diagram on the right, with ₹20 leaving your bank and your balance ticking down.](docs/media/desktop-debit.png)

## The problem

UPI is used by everyone and understood by few. Paying takes a scan and a PIN; everything after that is invisible. The questions people actually ask (who checks my PIN, did the money really move, what if it fails halfway) are answered in official documents written for banks. Tap to Paid turns them into something a curious non-expert can follow on a phone.

**Audience:** everyday UPI users arriving from a shared link, so the design starts at a 360px screen, in plain language. Second audience: designers and engineers, who get the case study at `/making-of`.

## How it’s built

**Content as data.** The whole story is one typed array in [`lib/story.ts`](lib/story.ts). Each chapter holds its copy and a diagram state: who is on stage, who is highlighted, which hops the packet makes, how the balances change. The text column and the diagram both read it. TypeScript rejects unknown glossary terms, and a check at build time fails if a diagram points at a player who isn’t on stage.

**Scroll → animation.** Each step’s text block measures its own progress with Motion’s `useScroll` (0 when its top crosses a reading line, 1 when its bottom does). A light `useSpring` smooths it, and `useTransform` maps it to SVG `pathLength` (the line drawing itself), the packet’s `transform` and the balance counters. The packet travels by distance along each curve (arc-length tables), so it always sits at the tip of the line.

**Two speeds of change.** React re-renders only when something discrete changes: the step, or which hop the packet is on. Between those, Motion values write straight to the SVG, so a frame of scrolling costs no React render.

**One diagram, two drivers.** The replay and what-if players turn a single time value into a step and its 0–1 progress, the same input scroll provides, and take over the diagram only while their own step is active.

**Reduced motion.** Follows the OS setting; a switch in the header overrides it on any device. With it on, nothing travels: the diagram cross-fades between the finished state of each step, and the players step through those stills.

**Diagram system.** One 320 × 290 coordinate space, sized so one unit is one pixel on a 360px phone. Nodes and labels are placed by hand; connectors are quadratic Béziers. The same layers draw both the live diagram and the static frames used in the case study.

The full case study (storyboard, motion principles, design system, architecture diagram) is at [/making-of](https://tap-to-paid.vercel.app/making-of).

## Accuracy

- Every technical claim traces to public documents from NPCI or the RBI, listed in the story’s **Sources** section. The claim-by-claim evidence, with quotes and page numbers, is in [`docs/fact-check.md`](docs/fact-check.md).
- No usage statistics: none was verified against a source, so none is shown.
- No logos or brand marks. UPI IDs and names are fictional.
- _Independent explainer. Not affiliated with NPCI or any bank or app._

## Accessibility

- All story text is real DOM text, rendered on the server; each diagram step has a written summary for screen readers.
- Glossary, timeline, what-if switcher, quiz and the reduce-motion switch all work from the keyboard, with a visible focus ring. A skip link comes first.
- Colour is never the only signal: each kind of packet has its own shape, and every status is an icon plus a word.
- Colour tokens are checked against WCAG AA by a script (`npm run check:contrast`, 20 pairings). The bright orange is fills-only; a darker orange is used for text.
- On short phones the diagram panel grows rather than letting its labels drop below 10px.

## Performance

Animations touch only `transform`, `opacity` and SVG `pathLength`. No scroll-jacking, no smooth-scroll library. Both pages are static HTML.

Measured on a local production build with Chrome (phone profile: slow 4G, 4× CPU slowdown):

|                                  | Phone profile   | Desktop |
| -------------------------------- | --------------- | ------- |
| First / largest contentful paint | ≈ 1.4 s         | ≤ 0.9 s |
| Cumulative layout shift          | 0               | 0       |
| Total blocking time              | ≈ 300 ms        | 0 ms    |
| Scrolling the whole story        | 57 fps (4× CPU) | 60 fps  |

_Lighthouse scores for the live site: to be added._

## Decisions and trade-offs

- **Motion over GSAP.** The story needs one thing, scroll position mapped onto SVG; Motion does it with React hooks and no second animation system.
- **SVG over canvas.** A few dozen shapes, crisp at any size, styled with the same tokens, with real text.
- **Native scroll over scroll-jacking.** Scroll speed is never changed; scrolling back reverses the animation for free.
- **`position: sticky` over JavaScript pinning.** The diagram stays in normal flow and releases on its own.
- **Stills over slower motion** for reduced motion, so the story stays complete without anything travelling.
- **Accuracy over a bigger number.** No unverified statistic, even as a hook.

## Tech stack

Next.js (App Router) · TypeScript (strict) · Tailwind CSS with design tokens as CSS variables · Motion · Radix UI · Lucide · `next/font` (Fraunces, Inter, IBM Plex Mono). Frontend only: no backend, no analytics, no tracking.

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000
```

| Script                   | What it does                               |
| ------------------------ | ------------------------------------------ |
| `npm run lint`           | ESLint (Next.js + TypeScript + a11y rules) |
| `npm run build`          | Production build, includes type-checking   |
| `npm run format`         | Prettier, including Tailwind class sorting |
| `npm run check:contrast` | WCAG contrast check of the colour tokens   |

## Project structure

```
app/                    routes (/ and /making-of), tokens in globals.css, OG image, icons
lib/story.ts            the story: chapters, diagram states, scenarios, quiz (typed data)
lib/glossary.ts         glossary definitions
lib/sources.ts          the NPCI and RBI documents cited
components/diagram/     SVG diagram: geometry, layout, live (scroll) and still versions
components/story/       sticky layout, scroll engine, chapter blocks
components/interactive/ replay player, what-if, glossary cards, quiz
components/making-of/   case-study sections, storyboard, architecture diagram
components/motion/      reduce-motion preference and switch
docs/fact-check.md      every claim, with its source, quote and page number
```

## Credits

Design and code: [Gunjanraj](https://github.com/Gunjanraj7).

Fonts: [Fraunces](https://github.com/undercasetype/Fraunces), [Inter](https://github.com/rsms/inter) and IBM Plex Mono, all under the SIL Open Font License. Illustrations are drawn in code.
