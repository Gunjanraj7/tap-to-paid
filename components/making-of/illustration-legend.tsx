import { NodeGlyph } from "@/components/diagram/glyphs";
import { Packet, type PacketGlyph } from "@/components/diagram/packet";
import type { NodeId } from "@/lib/story";

// The illustration system, drawn by the same components as the story.
// Glyphs are decorative here: the visible label next to each says what it is.

const nodeGlyphs: readonly { id: NodeId; label: string }[] = [
  { id: "you", label: "You" },
  { id: "app", label: "Your UPI app" },
  { id: "chaiwala", label: "Chai stall" },
  { id: "network", label: "UPI network" },
  { id: "yourBank", label: "Bank (both banks)" },
  { id: "rbi", label: "Reserve Bank of India" },
];

const packetGlyphs: readonly { kind: PacketGlyph; label: string }[] = [
  { kind: "qr", label: "QR code" },
  { kind: "lookup", label: "Name lookup" },
  { kind: "name", label: "Verified name" },
  { kind: "pin", label: "Secure PIN block" },
  { kind: "debit", label: "Money (debit, credit)" },
  { kind: "confirmation", label: "Confirmation" },
  { kind: "settlement", label: "Net settlement" },
];

function Swatch({
  viewBox,
  label,
  children,
}: {
  viewBox: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="grid justify-items-center gap-2 rounded-card border border-ink/15 bg-paper-deep px-2 py-4 text-center">
      <svg
        viewBox={viewBox}
        aria-hidden="true"
        className="h-16 w-auto overflow-visible"
      >
        {children}
      </svg>
      <span className="text-sm">{label}</span>
    </li>
  );
}

export function IllustrationLegend() {
  return (
    <div className="grid gap-8">
      <div className="grid gap-3">
        <h4 className="font-mono text-xs tracking-widest text-ink-muted uppercase">
          Nodes
        </h4>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {nodeGlyphs.map(({ id, label }) => (
            <Swatch key={id} viewBox="-42 -36 84 72" label={label}>
              <NodeGlyph id={id} />
            </Swatch>
          ))}
        </ul>
      </div>
      <div className="grid gap-3">
        <h4 className="font-mono text-xs tracking-widest text-ink-muted uppercase">
          Packets: one shape for each thing that travels
        </h4>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {packetGlyphs.map(({ kind, label }) => (
            <Swatch key={kind} viewBox="-26 -26 52 52" label={label}>
              <Packet kind={kind} />
            </Swatch>
          ))}
        </ul>
      </div>
    </div>
  );
}
