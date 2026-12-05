import type { ReactNode } from "react";

// Building blocks for the case study: numbered sections with an eyebrow
// (the section's name in the shared case-study order) and a headline.

export function CaseSection({
  id,
  number,
  eyebrow,
  title,
  children,
}: {
  id: string;
  number: number;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-8 border-t border-rule pt-12 pb-16 md:pt-16 md:pb-24"
    >
      <p className="font-mono text-xs tracking-widest text-accent-ink uppercase">
        {String(number).padStart(2, "0")} · {eyebrow}
      </p>
      <h2
        id={`${id}-title`}
        className="mt-4 max-w-[20ch] text-display-lg font-semibold"
      >
        {title}
      </h2>
      <div className="mt-8 grid gap-10">{children}</div>
    </section>
  );
}

/** Running text at a comfortable line length. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="grid max-w-measure gap-5 text-lg [&_code]:font-mono [&_code]:text-[0.9em]">
      {children}
    </div>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-6 max-w-[24ch] text-display-md font-medium">
      {children}
    </h3>
  );
}

/**
 * A list of points, each with a short bold lead. `wide` lets a long list
 * run in two columns on large screens instead of one narrow strip.
 */
export function PointList({
  items,
  wide = false,
}: {
  items: readonly { lead: string; text: ReactNode }[];
  wide?: boolean;
}) {
  return (
    <ul
      className={`grid gap-4 text-lg ${
        wide
          ? "max-w-measure lg:max-w-none lg:grid-cols-2 lg:gap-x-12 lg:gap-y-6"
          : "max-w-measure"
      }`}
    >
      {items.map(({ lead, text }) => (
        <li key={lead} className="border-l-2 border-accent-ink pl-4">
          <strong className="font-semibold">{lead}</strong> {text}
        </li>
      ))}
    </ul>
  );
}
