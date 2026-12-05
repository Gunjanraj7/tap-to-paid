import type { DiagramState } from "@/lib/story";
import { BalancePill, Callout, Caption, StatusBadge } from "./annotations";
import { pointAt, round, subCurve, tAtFraction, toPathData } from "./geometry";
import { NodeGlyph } from "./glyphs";
import { DASHED, HopArrow, NodeLabelFor, Roads, inDrawOrder } from "./layers";
import {
  VIEWBOX,
  balanceLayout,
  calloutAnchor,
  cameraOffset,
  captionAnchor,
  hopIndexAt,
  hopProgressAt,
  layout,
  routesFor,
} from "./layout";
import { Packet, type PacketGlyph } from "./packet";

type DiagramProps = {
  state: DiagramState;
  /** How far through the step's hops the packet is, 0–1 (default: the end). */
  progress?: number;
  /**
   * id of visible text that already describes this step (e.g. a
   * figcaption). Without it, the step summary becomes the aria-label.
   */
  labelledBy?: string;
  /** Sizing classes; defaults to h-auto (scale with the width). */
  className?: string;
};

/**
 * The diagram for one step as a still image: a pure function of its state,
 * with no hooks or effects. Used for the storyboard frames on /making-of and
 * for the reduced-motion mode of the story. The scroll-driven version is LiveDiagram; both share
 * the same layers, layout and timing rules, so a still at progress 0.4 matches
 * the animation at 0.4.
 */
export function Diagram({
  state,
  progress = 1,
  labelledBy,
  className = "h-auto",
}: DiagramProps) {
  const visible = new Set(state.visible);
  const active = new Set(state.active);
  const shown = inDrawOrder(visible);

  const routes = routesFor(state.hops);
  const n = routes.length;
  const current = n > 0 ? hopIndexAt(n, progress) : -1;
  const currentHop = state.hops[current];

  let packet: { x: number; y: number; kind: PacketGlyph } | null = null;
  const currentRoute = routes[current];
  if (currentRoute && currentHop) {
    const s = hopProgressAt(n, progress, current);
    const point = pointAt(
      currentRoute.curve,
      tAtFraction(currentRoute.table, s),
    );
    packet = { ...point, kind: currentHop.carries };
  } else if (state.packetAt) {
    packet = { ...layout[state.packetAt].rest, kind: "rest" };
  }

  const p = Math.min(1, Math.max(0, progress));

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
      role="img"
      aria-label={labelledBy ? undefined : state.summary}
      aria-labelledby={labelledBy}
      className={`block w-full overflow-visible font-sans ${className}`}
    >
      <g transform={`translate(0 ${cameraOffset(state.visible)})`}>
        <Roads visible={visible} />

        {shown.map((id) => {
          const { center, clearance } = layout[id];
          const isActive = active.has(id);
          return (
            <g key={id} transform={`translate(${center.x} ${center.y})`}>
              {isActive && (
                <circle
                  r={clearance + 2}
                  className="fill-accent"
                  opacity={0.14}
                />
              )}
              <g opacity={isActive ? 1 : 0.45}>
                <NodeGlyph id={id} />
              </g>
            </g>
          );
        })}

        {routes.map(({ curve, table }, i) => {
          const s = hopProgressAt(n, progress, i);
          return (
            <g
              key={i}
              className="fill-none stroke-network"
              strokeWidth={2}
              strokeLinecap="round"
            >
              {s < 1 && <path d={toPathData(curve)} {...DASHED} />}
              {s > 0 && s < 1 && (
                <path
                  d={toPathData(subCurve(curve, 0, tAtFraction(table, s)))}
                />
              )}
              {s >= 1 && (
                <>
                  <path d={toPathData(curve)} />
                  <HopArrow curve={curve} />
                </>
              )}
            </g>
          );
        })}

        {shown.map((id) => (
          <NodeLabelFor key={id} id={id} active={active.has(id)} />
        ))}

        {(["you", "chaiwala"] as const)
          .filter((who) => visible.has(balanceLayout[who].at))
          .map((who) => {
            const { from, to } = state.balances[who];
            return (
              <BalancePill
                key={who}
                at={balanceLayout[who].pill}
                // Whole rupees only: a counter mid-tick never shows paise.
                value={Math.round(from + (to - from) * p)}
                delta={to - from}
                deltaSide={balanceLayout[who].deltaSide}
              />
            );
          })}

        {state.badges?.map((b) => (
          <StatusBadge
            key={`${b.at}-${b.kind}`}
            at={layout[b.at].badge}
            kind={b.kind}
            text={b.text}
          />
        ))}

        {state.callout && <Callout at={calloutAnchor} text={state.callout} />}
        {currentHop && <Caption at={captionAnchor} text={currentHop.label} />}

        {packet && (
          <g transform={`translate(${round(packet.x)} ${round(packet.y)})`}>
            <Packet kind={packet.kind} />
          </g>
        )}
      </g>
    </svg>
  );
}
