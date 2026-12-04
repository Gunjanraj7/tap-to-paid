import { nodes, type NodeId } from "@/lib/story";
import { NodeLabel } from "./annotations";
import { angleAt, round, toPathData, type Curve } from "./geometry";
import { edgeCurve, edges, layout } from "./layout";

// Layers shared by the still diagram and the scroll-driven one. They hold no
// motion of their own: whatever animates wraps them.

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

export function inDrawOrder(ids: Iterable<NodeId>): NodeId[] {
  const set = new Set(ids);
  return NODE_ORDER.filter((id) => set.has(id));
}

export const ALL_NODES: readonly NodeId[] = NODE_ORDER;

/** The map's faint roads, only between nodes that are on screen. */
export function Roads({ visible }: { visible: ReadonlySet<NodeId> }) {
  return (
    <g className="fill-none stroke-rule" strokeWidth={2} strokeLinecap="round">
      {edges
        .filter((e) => e.base && visible.has(e.a) && visible.has(e.b))
        .map((e) => (
          <path key={`${e.a}-${e.b}`} d={toPathData(edgeCurve(e))} />
        ))}
    </g>
  );
}

export function NodeLabelFor({ id, active }: { id: NodeId; active: boolean }) {
  return (
    <NodeLabel
      at={layout[id].label}
      label={nodes[id].diagramLabel}
      sublabel={nodes[id].diagramSublabel}
      active={active}
    />
  );
}

/** Arrowhead at the end of a finished hop, pointing along the curve. */
export function HopArrow({ curve }: { curve: Curve }) {
  const end = curve.p1;
  return (
    <path
      d="M0 0L-7 -4L-7 4Z"
      transform={`translate(${round(end.x)} ${round(end.y)}) rotate(${round(angleAt(curve, 1))})`}
      className="fill-network stroke-network"
      strokeLinejoin="round"
      strokeWidth={1}
    />
  );
}

/** Upcoming legs are dashed: the road ahead. */
export const DASHED = { strokeDasharray: "2 5", opacity: 0.6 } as const;
