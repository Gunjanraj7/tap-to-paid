import type { PacketKind } from "@/lib/story";

// The packet: one small shape per thing that travels, so the reader can tell
// a PIN from money from a reply without relying on colour. Drawn around
// (0, 0); every shape is accent-filled with an ink outline and ink marks
// (ink on accent is 5.9:1).

export type PacketGlyph = PacketKind | "rest";

const STROKE = 1.5;

function Coin({ text, size }: { text: string; size: number }) {
  return (
    <>
      <circle r={12} className="fill-accent stroke-ink" strokeWidth={STROKE} />
      <text
        textAnchor="middle"
        dy="0.35em"
        fontSize={size}
        fontWeight={500}
        className="fill-ink font-mono"
      >
        {text}
      </text>
    </>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <>
      <rect
        x={-12}
        y={-8.5}
        width={24}
        height={17}
        rx={3}
        className="fill-accent stroke-ink"
        strokeWidth={STROKE}
      />
      {children}
    </>
  );
}

function Shape({ kind }: { kind: PacketGlyph }) {
  switch (kind) {
    case "rest":
    case "debit":
    case "credit":
      return <Coin text="₹20" size={8.5} />;
    case "settlement":
      return <Coin text="NET" size={7.5} />;
    case "pin":
      // A shield holding four PIN dots: the sealed credentials block.
      return (
        <>
          <path
            d="M0 -13L10.5 -8.5V-1C10.5 6 5.5 10.5 0 13C-5.5 10.5 -10.5 6 -10.5 -1V-8.5Z"
            className="fill-accent stroke-ink"
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          {[-5.25, -1.75, 1.75, 5.25].map((x) => (
            <circle key={x} cx={x} cy={-1} r={1.3} className="fill-ink" />
          ))}
        </>
      );
    case "lookup":
      return (
        <Card>
          <text
            textAnchor="middle"
            dy="0.35em"
            fontSize={11}
            fontWeight={600}
            className="fill-ink font-mono"
          >
            ?
          </text>
        </Card>
      );
    case "name":
      // A tiny ID card: a person and their name.
      return (
        <Card>
          <circle cx={-6} cy={-2.5} r={2.5} className="fill-ink" />
          <path d="M-10 4.5a4 3.5 0 0 1 8 0z" className="fill-ink" />
          <path
            d="M1 -2h7M1 2.5h5"
            className="stroke-ink"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </Card>
      );
    case "qr":
      return (
        <>
          <rect
            x={-10.5}
            y={-10.5}
            width={21}
            height={21}
            rx={2}
            className="fill-accent stroke-ink"
            strokeWidth={STROKE}
          />
          <path
            d="M-7 -7h5v5h-5zM2 -7h5v5h-5zM-7 2h5v5h-5zM2 2h2v2h-2zM5 5h2v2h-2z"
            className="fill-ink"
          />
        </>
      );
    case "confirmation":
      return (
        <>
          <circle
            r={12}
            className="fill-accent stroke-ink"
            strokeWidth={STROKE}
          />
          <path
            d="M-5.5 0.5l3.5 3.5l7 -7.5"
            className="fill-none stroke-ink"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
  }
}

export function Packet({ kind }: { kind: PacketGlyph }) {
  return (
    <g>
      {/* Soft glow. A flat translucent disc, not a blur filter: filters are
          expensive to repaint on every scroll frame. */}
      <circle r={18} className="fill-accent" opacity={0.28} />
      <Shape kind={kind} />
    </g>
  );
}
