import { nodes, type DiagramState, type NodeId } from "@/lib/story";
import {
  BalancePill,
  Callout,
  Caption,
  NodeLabel,
  StatusBadge,
} from "./annotations";
import { angleAt, round, subCurve, toPathData, type Curve } from "./geometry";
import { NodeGlyph } from "./glyphs";
import {
  VIEWBOX,
  balanceLayout,
  calloutAnchor,
  captionAnchor,
  edgeCurve,
  edges,
  journeyAt,
  layout,
  type HopStatus,
} from "./layout";
import { Packet, type PacketGlyph } from "./packet";

type DiagramProps = {
  state: DiagramState;
  /**
   * How far through the chapter's hops the packet is, 0–1. The static
   * diagram defaults to the end of the step; Phase 4 drives it from scroll.
   */
  progress?: number;
  /**
   * id of visible text that already describes this step (e.g. a
   * figcaption). Without it, the step summary becomes the aria-label.
   */
  labelledBy?: string;
  className?: string;
};

// Back-to-front order, so the packet's route is drawn over the map's roads.
const NODE_ORDER: readonly NodeId[] = [
  "rbi",
  "yourBank",
  "chaiwalaBank",
  "network",
  "you",
  "app",
  "chaiwala",
];

/**
 * The whole diagram for one step, as a pure function of its state: the same
 * state always draws the same picture, with no hooks or effects. That makes
 * every step testable as a still image, and lets reduced-motion mode simply
 * show these stills.
 */
export function Diagram({
  state,
  progress = 1,
  labelledBy,
  className = "",
}: DiagramProps) {
  const visible = new Set(state.visible);
  const active = new Set(state.active);
  const shown = NODE_ORDER.filter((id) => visible.has(id));

  const journey =
    state.hops.length > 0 ? journeyAt(state.hops, progress) : null;
  const currentHop = journey ? state.hops[journey.hopIndex] : undefined;

  let packet: { x: number; y: number; kind: PacketGlyph } | null = null;
  if (journey && currentHop) {
    packet = { ...journey.packet, kind: currentHop.carries };
  } else if (state.packetAt) {
    packet = { ...layout[state.packetAt].rest, kind: "rest" };
  }

  const p = Math.min(1, Math.max(0, progress));
  const balances = (["you", "chaiwala"] as const)
    .filter((who) => visible.has(balanceLayout[who].at))
    .map((who) => {
      const { from, to } = state.balances[who];
      return {
        who,
        // Whole rupees only: a counter mid-tick should never show paise.
        value: Math.round(from + (to - from) * p),
        delta: to - from,
      };
    });

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
      role="img"
      aria-label={labelledBy ? undefined : state.summary}
      aria-labelledby={labelledBy}
      className={`block h-auto w-full overflow-visible font-sans ${className}`}
    >
      {/* The map's roads: faint, only between nodes that are on screen. */}
      <g
        className="fill-none stroke-rule"
        strokeWidth={2}
        strokeLinecap="round"
      >
        {edges
          .filter((e) => e.base && visible.has(e.a) && visible.has(e.b))
          .map((e) => (
            <path key={`${e.a}-${e.b}`} d={toPathData(edgeCurve(e))} />
          ))}
      </g>

      {/* Nodes. Inactive ones dim; active ones sit on a soft accent disc. */}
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

      {journey?.curves.map((curve, i) => (
        <HopPath
          key={i}
          curve={curve}
          status={journey.status[i] ?? "upcoming"}
          t={i === journey.hopIndex ? journey.hopT : 0}
        />
      ))}

      {shown.map((id) => (
        <NodeLabel
          key={id}
          at={layout[id].label}
          label={nodes[id].diagramLabel}
          sublabel={nodes[id].diagramSublabel}
          active={active.has(id)}
        />
      ))}

      {balances.map(({ who, value, delta }) => (
        <BalancePill
          key={who}
          at={balanceLayout[who].pill}
          value={value}
          delta={delta}
          deltaSide={balanceLayout[who].deltaSide}
        />
      ))}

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
    </svg>
  );
}

/**
 * One leg of the route. Upcoming legs are dashed (the road ahead), finished
 * legs are solid with an arrowhead, and the current leg is solid up to the
 * packet. Phase 4 animates the same split with SVG pathLength.
 */
function HopPath({
  curve,
  status,
  t,
}: {
  curve: Curve;
  status: HopStatus;
  t: number;
}) {
  const end = curve.p1;
  return (
    <g
      className="fill-none stroke-network"
      strokeWidth={2}
      strokeLinecap="round"
    >
      {status !== "done" && (
        <path d={toPathData(curve)} strokeDasharray="2 5" opacity={0.6} />
      )}
      {status === "current" && t > 0 && (
        <path d={toPathData(subCurve(curve, 0, t))} />
      )}
      {status === "done" && (
        <>
          <path d={toPathData(curve)} />
          <path
            d="M0 0L-7 -4L-7 4Z"
            transform={`translate(${round(end.x)} ${round(end.y)}) rotate(${round(angleAt(curve, 1))})`}
            className="fill-network"
            strokeLinejoin="round"
            strokeWidth={1}
          />
        </>
      )}
    </g>
  );
}
