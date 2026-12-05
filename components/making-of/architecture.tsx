import { ArrowDown } from "lucide-react";
import type { ReactNode } from "react";

type Box = {
  name: string;
  where: "server" | "client" | "data" | "shared";
  text: ReactNode;
};
type Tier = { label: string; boxes: readonly Box[]; then?: string };

// The architecture as an ordered list of layers, not an image: it reflows
// to one column on a phone and reads in order with a screen reader. Arrows
// are decorative; each layer's "then" line says what flows down.
const tiers: readonly Tier[] = [
  {
    label: "Data",
    boxes: [
      {
        name: "lib/story.ts",
        where: "data",
        text: "One typed array of chapters: the copy, its glossary terms, and a diagram state for each step.",
      },
      {
        name: "lib/glossary.ts · lib/sources.ts",
        where: "data",
        text: "Definitions for the term cards, and the NPCI and RBI documents every claim cites.",
      },
    ],
    then: "derived, never typed out twice; a bad reference fails the build",
  },
  {
    label: "Derived",
    boxes: [
      {
        name: "steps",
        where: "data",
        text: "The scroll steps: every chapter that has a diagram.",
      },
      {
        name: "replaySteps · scenarioSteps()",
        where: "data",
        text: "The replay’s timeline, and each what-if’s: the replay up to the step where it breaks.",
      },
    ],
    then: "the text and the diagram both read the same steps",
  },
  {
    label: "Text",
    boxes: [
      {
        name: "ChapterBlock",
        where: "server",
        text: "Each chapter as real DOM text, rendered on the server. A step’s block measures its own scroll progress (StepBlock).",
      },
    ],
    then: "which step is active, and its progress from 0 to 1",
  },
  {
    label: "Drivers",
    boxes: [
      {
        name: "ScrollStory",
        where: "client",
        text: "Picks the active step and smooths its progress with a light spring. Scroll is the default driver.",
      },
      {
        name: "Player",
        where: "client",
        text: "Replay and what-if: one time value becomes a step and its progress. It takes over the diagram only while its own step is active.",
      },
    ],
    then: "a step and a progress Motion value",
  },
  {
    label: "Drawing",
    boxes: [
      {
        name: "LiveDiagram",
        where: "client",
        text: "Re-renders when the step changes. Within a step, Motion values move the packet, draw the lines and tick the balances.",
      },
      {
        name: "Diagram",
        where: "server",
        text: "The same picture as a pure function of (state, progress): the stills on this page.",
      },
    ],
    then: "both built from the same parts",
  },
  {
    label: "Shared",
    boxes: [
      {
        name: "geometry.ts",
        where: "data",
        text: "Curves, and arc-length tables so the packet travels by distance.",
      },
      {
        name: "layout.ts",
        where: "data",
        text: "Hand-placed node positions, routes and hop timing.",
      },
      {
        name: "layers.tsx",
        where: "shared",
        text: "Roads, labels and arrows drawn the same way in both diagrams.",
      },
    ],
  },
];

const whereLabel: Record<Box["where"], string> = {
  data: "data / logic",
  server: "server component",
  client: "client component",
  shared: "server and client",
};

export function Architecture() {
  return (
    <figure className="grid gap-4">
      <ol className="grid gap-2">
        {tiers.map((tier) => (
          <li key={tier.label} className="grid gap-2">
            <div className="grid gap-3 md:grid-cols-[7rem_1fr] md:items-start">
              <p className="font-mono text-xs tracking-widest text-accent-ink uppercase md:pt-4">
                {tier.label}
              </p>
              <ul className="grid gap-3 md:auto-cols-fr md:grid-flow-col">
                {tier.boxes.map((box) => (
                  <li
                    key={box.name}
                    className={`grid content-start gap-2 rounded-card border p-4 ${
                      box.where === "client"
                        ? "border-network bg-paper"
                        : "border-ink/15 bg-paper-deep"
                    }`}
                  >
                    <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <code className="font-mono text-sm font-medium wrap-anywhere">
                        {box.name}
                      </code>
                      <span className="font-mono text-xs text-ink-muted">
                        {whereLabel[box.where]}
                      </span>
                    </p>
                    <p className="text-sm text-ink-muted">{box.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            {tier.then && (
              <p className="flex items-center gap-2 py-1 font-mono text-xs text-ink-muted md:pl-[8rem]">
                <ArrowDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-network"
                />
                {tier.then}
              </p>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="max-w-measure text-sm text-ink-muted">
        How one data file drives both the text and the diagram. Client
        components have a blue border; everything else runs on the server or at
        build time.
      </figcaption>
    </figure>
  );
}
