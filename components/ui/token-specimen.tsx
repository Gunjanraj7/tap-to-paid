// A live view of the design tokens. Used on the Phase 1 placeholder page and
// intended for reuse in the /making-of "Design" section (Phase 6).
//
// Class names are written out in full (not built from strings) because
// Tailwind only generates classes it can find literally in the source.

type TypeSample = {
  token: string;
  className: string;
  sample: string;
};

type Swatch = {
  token: string;
  className: string;
  role: string;
};

const typeSamples: readonly TypeSample[] = [
  {
    token: "display-2xl",
    className: "font-display text-display-2xl font-semibold",
    sample: "₹20",
  },
  {
    token: "display-xl",
    className: "font-display text-display-xl font-semibold",
    sample: "Paid ✓",
  },
  {
    token: "display-lg",
    className: "font-display text-display-lg font-semibold",
    sample: "Who is this?",
  },
  {
    token: "display-md",
    className: "font-display text-display-md font-medium",
    sample: "The cast",
  },
  {
    token: "lg (lead)",
    className: "text-lg",
    sample: "You scan. You type your PIN. What just happened?",
  },
  {
    token: "base (body)",
    className: "text-base",
    sample: "Your bank checks the PIN and the balance, then takes ₹20 out.",
  },
  {
    token: "mono",
    className: "font-mono text-base",
    sample: "chaiwala@examplebank · ₹20.00",
  },
  { token: "sm", className: "text-sm", sample: "Caption and footer text." },
];

const swatches: readonly Swatch[] = [
  { token: "paper", className: "bg-paper", role: "Page background" },
  { token: "paper-deep", className: "bg-paper-deep", role: "Panels, cards" },
  { token: "ink", className: "bg-ink", role: "Text, outlines" },
  { token: "ink-muted", className: "bg-ink-muted", role: "Secondary text" },
  { token: "rule", className: "bg-rule", role: "Decorative hairlines" },
  { token: "accent", className: "bg-accent", role: "Packet + highlight fills" },
  {
    token: "accent-ink",
    className: "bg-accent-ink",
    role: "Orange text, thin strokes",
  },
  { token: "network", className: "bg-network", role: "Network lines, focus" },
  { token: "success", className: "bg-success", role: "Success state" },
  { token: "danger", className: "bg-danger", role: "Failure state" },
  { token: "pending", className: "bg-pending", role: "Pending state" },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-widest text-accent-ink uppercase">
      {children}
    </p>
  );
}

export function TokenSpecimen() {
  return (
    <div className="grid gap-16">
      <section aria-labelledby="specimen-type">
        <Eyebrow>Tokens</Eyebrow>
        <h2 id="specimen-type" className="mt-3 text-display-md font-medium">
          Type scale
        </h2>
        <dl className="mt-8 grid gap-6">
          {typeSamples.map(({ token, className, sample }) => (
            <div
              key={token}
              className="grid gap-2 border-t border-rule pt-4 md:grid-cols-[10rem_1fr] md:items-baseline"
            >
              <dt className="font-mono text-xs text-ink-muted">{token}</dt>
              <dd className={`${className} min-w-0 break-words`}>{sample}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="specimen-colour">
        <Eyebrow>Tokens</Eyebrow>
        <h2 id="specimen-colour" className="mt-3 text-display-md font-medium">
          Colour
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {swatches.map(({ token, className, role }) => (
            <li key={token} className="grid content-start gap-2">
              <span
                aria-hidden="true"
                className={`${className} block h-16 rounded-card border border-ink/15`}
              />
              <span className="font-mono text-xs">{token}</span>
              <span className="text-sm text-ink-muted">{role}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
