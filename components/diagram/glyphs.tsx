import type { NodeId } from "@/lib/story";

// Flat, geometric node illustrations. Each is drawn around (0, 0) and placed
// by the diagram, so a glyph knows nothing about the layout. Every glyph has
// an ink outline: the bright accent is only 2.7:1 on paper and must never be
// the only edge of a shape (see app/globals.css).

const STROKE = 1.75;

function Person() {
  return (
    <g className="fill-paper stroke-ink" strokeWidth={STROKE}>
      <circle cx={0} cy={-12} r={7} />
      <path d="M-13 20v-5a13 13 0 0 1 26 0v5z" strokeLinejoin="round" />
    </g>
  );
}

function Phone() {
  return (
    <g>
      <rect
        x={-17}
        y={-29}
        width={34}
        height={58}
        rx={6}
        className="fill-ink"
      />
      <rect
        x={-13.5}
        y={-23}
        width={27}
        height={44}
        rx={2}
        className="fill-paper-deep"
      />
      <rect
        x={-4}
        y={-26.5}
        width={8}
        height={1.6}
        rx={0.8}
        className="fill-paper"
      />
      {/* Viewfinder corners: the app is scanning. */}
      <path
        d="M-8 -9v-4h4M4 -13h4v4M8 5v4h-4M-4 9h-4v-4"
        className="fill-none stroke-ink"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function Stall() {
  // Four scallops under the awning, each 19 units wide.
  const scallops = "a9.5 9.5 0 0 0 19 0".repeat(4);
  return (
    <g strokeWidth={STROKE} strokeLinejoin="round">
      {/* Posts first, so the awning and counter overlap their ends. */}
      <path d="M-31 -24V0M31 -24V0" className="stroke-ink" />
      <path
        d={`M-38 -24L-32 -36H32L38 -24Z M-38 -24${scallops}`}
        className="fill-accent stroke-ink"
      />
      <rect
        x={-36}
        y={0}
        width={72}
        height={30}
        rx={2}
        className="fill-paper stroke-ink"
      />
      {/* Payment speaker: the box that says "₹20 received". */}
      <rect
        x={-27}
        y={-10}
        width={11}
        height={10}
        rx={2}
        className="fill-ink"
      />
      <circle cx={-21.5} cy={-5} r={2.5} className="fill-paper" />
      {/* Cup of chai, with steam. */}
      <path d="M13 -10h10l-1.5 10h-7z" className="fill-paper stroke-ink" />
      <path
        d="M16 -14q-2 -3 0 -6M20 -14q-2 -3 0 -6"
        className="fill-none stroke-ink-muted"
        strokeWidth={1.25}
        strokeLinecap="round"
      />
      {/* The QR sticker on the counter. */}
      <rect
        x={-8}
        y={6}
        width={17}
        height={17}
        rx={1}
        className="fill-paper stroke-ink"
        strokeWidth={1.25}
      />
      <path
        d="M-6 8h4v4h-4zM3 8h4v4h-4zM-6 17h4v4h-4zM3 17h2v2h-2zM5 19h2v2h-2zM0 13h2v2h-2z"
        className="fill-ink"
      />
    </g>
  );
}

function Hub() {
  const spokes = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    return {
      x: Math.round(Math.cos(a) * 1500) / 100,
      y: Math.round(Math.sin(a) * 1500) / 100,
    };
  });
  return (
    <g>
      <circle r={24} className="fill-network" />
      <g className="stroke-paper" strokeWidth={1.25} opacity={0.55}>
        <circle r={15} fill="none" />
        {spokes.map((s, i) => (
          <line key={i} x1={0} y1={0} x2={s.x} y2={s.y} />
        ))}
      </g>
      <g className="fill-paper">
        <circle r={4.5} />
        {spokes.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={2.5} />
        ))}
      </g>
    </g>
  );
}

function Bank() {
  return (
    <g
      className="fill-paper stroke-ink"
      strokeWidth={STROKE}
      strokeLinejoin="round"
    >
      <path d="M-26 -10L0 -24L26 -10Z" />
      <rect x={-24} y={-10} width={48} height={5} />
      {[-15, -5, 5, 15].map((x) => (
        <rect key={x} x={x - 2.5} y={-5} width={5} height={19} />
      ))}
      <rect x={-27} y={14} width={54} height={5} />
      <rect x={-30} y={19} width={60} height={4} />
    </g>
  );
}

function Vault() {
  return (
    <g className="stroke-ink" strokeWidth={STROKE} strokeLinejoin="round">
      <rect
        x={-17}
        y={-16}
        width={34}
        height={30}
        rx={4}
        className="fill-paper"
      />
      <circle r={8} cy={-1} className="fill-paper-deep" />
      <path d="M0 -9v16M-8 -1h16" strokeWidth={1.25} />
      <path d="M-12 14v4M12 14v4" />
    </g>
  );
}

const glyphs: Record<NodeId, () => React.ReactElement> = {
  you: Person,
  app: Phone,
  chaiwala: Stall,
  network: Hub,
  yourBank: Bank,
  chaiwalaBank: Bank,
  rbi: Vault,
};

export function NodeGlyph({ id }: { id: NodeId }) {
  const Glyph = glyphs[id];
  return <Glyph />;
}
