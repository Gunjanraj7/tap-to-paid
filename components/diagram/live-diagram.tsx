// No "use client" here on purpose: this takes a MotionValue prop, which can't
// cross from server to client, so it is only ever rendered inside the
// client-side ScrollStory (which makes it client code too).

import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useMemo, useState } from "react";
import { duration, ease } from "@/lib/motion";
import {
  formatRupees,
  type DiagramState,
  type NodeId,
  type Step,
} from "@/lib/story";
import {
  Callout,
  Caption,
  DELTA_TEXT,
  PILL_RECT_CLASS,
  PILL_TEXT,
  StatusBadge,
  balanceGeometry,
  deltaLabel,
} from "./annotations";
import { toPathData, type Point } from "./geometry";
import { NodeGlyph } from "./glyphs";
import { ALL_NODES, DASHED, HopArrow, NodeLabelFor } from "./layers";
import {
  VIEWBOX,
  balanceLayout,
  calloutAnchor,
  cameraOffset,
  captionAnchor,
  edgeCurve,
  edges,
  hopIndexAt,
  hopProgressAt,
  layout,
  packetPoint,
  routesFor,
  type Route,
} from "./layout";
import { Packet } from "./packet";

type LiveDiagramProps = {
  step: Step;
  /** 0–1 through the current step, driven by scroll. */
  progress: MotionValue<number>;
  /**
   * Where progress comes from ("scroll", or a player). Part of the keys
   * below, so switching source remounts the moving parts cleanly.
   */
  scene?: string;
  className?: string;
};

const fade = { duration: duration.base, ease: ease.out };

/*
 * The scroll-driven diagram. Two kinds of change, handled differently:
 *
 * - Step changes (a new chapter scrolls in) are rare. They re-render with
 *   React, and nodes, highlights and the camera ease to their new values
 *   over time (opacity and transform only).
 * - Progress within a step changes every scroll frame. It never re-renders
 *   React: Motion values feed the packet's transform, each route's
 *   pathLength and the balance text directly.
 */
export function LiveDiagram({
  step,
  progress,
  scene = "scroll",
  className = "",
}: LiveDiagramProps) {
  const state = step.diagram;
  const visible = new Set(state.visible);
  const active = new Set(state.active);
  // Curves and length tables depend only on the step; build them once per step.
  const routes = useMemo(() => routesFor(state.hops), [state.hops]);

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
      role="img"
      aria-label={state.summary}
      className={`block overflow-visible font-sans ${className}`}
    >
      <motion.g
        initial={false}
        animate={{ y: cameraOffset(state.visible) }}
        transition={{ duration: duration.slow, ease: ease.emphasized }}
      >
        {/* Every node and road is always in the DOM; hidden ones fade to 0,
            so a node arriving in a later step fades in instead of popping. */}
        <g
          className="fill-none stroke-rule"
          strokeWidth={2}
          strokeLinecap="round"
        >
          {edges
            .filter((e) => e.base)
            .map((e) => (
              <motion.path
                key={`${e.a}-${e.b}`}
                d={toPathData(edgeCurve(e))}
                initial={false}
                animate={{
                  opacity: visible.has(e.a) && visible.has(e.b) ? 1 : 0,
                }}
                transition={fade}
              />
            ))}
        </g>

        {ALL_NODES.map((id) => (
          <LiveNode
            key={id}
            id={id}
            visible={visible.has(id)}
            active={active.has(id)}
          />
        ))}

        {/* Keyed by step: a new step starts its routes and packet fresh
            rather than tweening from the previous step's positions. */}
        <LiveRoutes
          key={`routes-${scene}-${step.id}`}
          routes={routes}
          progress={progress}
        />

        {ALL_NODES.map((id) => (
          <motion.g
            key={id}
            initial={false}
            animate={{ opacity: visible.has(id) ? 1 : 0 }}
            transition={fade}
          >
            <NodeLabelFor id={id} active={active.has(id)} />
          </motion.g>
        ))}

        <LiveOverlay
          key={`overlay-${scene}-${step.id}`}
          state={state}
          routes={routes}
          progress={progress}
        />
      </motion.g>
    </svg>
  );
}

function LiveNode({
  id,
  visible,
  active,
}: {
  id: NodeId;
  visible: boolean;
  active: boolean;
}) {
  const { center, clearance } = layout[id];
  return (
    // Placement stays a plain SVG attribute; Motion only animates opacity
    // on the inner groups, so it never rewrites this transform.
    <g transform={`translate(${center.x} ${center.y})`}>
      <motion.g
        initial={false}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={fade}
      >
        <motion.circle
          r={clearance + 2}
          className="fill-accent"
          initial={false}
          animate={{ opacity: active ? 0.14 : 0 }}
          transition={fade}
        />
        <motion.g
          initial={false}
          animate={{ opacity: active ? 1 : 0.45 }}
          transition={fade}
        >
          <NodeGlyph id={id} />
        </motion.g>
      </motion.g>
    </g>
  );
}

function LiveRoutes({
  routes,
  progress,
}: {
  routes: readonly Route[];
  progress: MotionValue<number>;
}) {
  return (
    <>
      {routes.map((route, i) => (
        <LiveHop
          key={i}
          route={route}
          index={i}
          count={routes.length}
          progress={progress}
        />
      ))}
    </>
  );
}

function LiveHop({
  route,
  index,
  count,
  progress,
}: {
  route: Route;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  // pathLength is measured along the path, and the packet travels by
  // distance too (see tAtFraction), so the drawn line ends under the packet.
  const drawn = useTransform(progress, (p) => hopProgressAt(count, p, index));
  // A zero-length path with round caps still paints a dot; hide it instead.
  const solidOpacity = useTransform(drawn, (s) => (s > 0.001 ? 1 : 0));
  const done = useTransform(drawn, (s) => (s >= 1 ? 1 : 0));
  const aheadOpacity = useTransform(drawn, (s) =>
    s >= 1 ? 0 : DASHED.opacity,
  );
  const d = toPathData(route.curve);

  return (
    <g
      className="fill-none stroke-network"
      strokeWidth={2}
      strokeLinecap="round"
    >
      <motion.path
        d={d}
        strokeDasharray={DASHED.strokeDasharray}
        style={{ opacity: aheadOpacity }}
      />
      <motion.path d={d} style={{ pathLength: drawn, opacity: solidOpacity }} />
      <motion.g style={{ opacity: done }}>
        <HopArrow curve={route.curve} />
      </motion.g>
    </g>
  );
}

function LiveOverlay({
  state,
  routes,
  progress,
}: {
  state: DiagramState;
  routes: readonly Route[];
  progress: MotionValue<number>;
}) {
  const count = routes.length;

  // Which hop the packet is on decides its shape and the status line. That
  // changes a few times per step, so it is React state, updated only when
  // the index actually changes rather than on every frame.
  const [hop, setHop] = useState(() =>
    count > 0 ? hopIndexAt(count, progress.get()) : -1,
  );
  useMotionValueEvent(progress, "change", (p) => {
    if (count > 0) setHop(hopIndexAt(count, p));
  });
  const currentHop = state.hops[hop];

  const rest: Point | null = state.packetAt
    ? layout[state.packetAt].rest
    : null;
  const x = useTransform(progress, (p) =>
    count > 0 ? packetPoint(routes, p).x : (rest?.x ?? 0),
  );
  const y = useTransform(progress, (p) =>
    count > 0 ? packetPoint(routes, p).y : (rest?.y ?? 0),
  );
  // Badges and the decoded UPI ID appear as the last packet arrives.
  const arrived = useTransform(progress, (p) =>
    count === 0 ? 1 : Math.min(1, Math.max(0, (p - 0.9) / 0.1)),
  );

  const showPacket = count > 0 || rest !== null;

  return (
    <>
      {(["you", "chaiwala"] as const)
        .filter((who) => state.visible.includes(balanceLayout[who].at))
        .map((who) => (
          <LiveBalance
            key={who}
            who={who}
            from={state.balances[who].from}
            to={state.balances[who].to}
            progress={progress}
          />
        ))}

      {state.badges && state.badges.length > 0 && (
        <motion.g style={{ opacity: arrived }}>
          {state.badges.map((b) => (
            <StatusBadge
              key={`${b.at}-${b.kind}`}
              at={layout[b.at].badge}
              kind={b.kind}
              text={b.text}
            />
          ))}
        </motion.g>
      )}

      {state.callout && (
        <motion.g style={{ opacity: arrived }}>
          <Callout at={calloutAnchor} text={state.callout} />
        </motion.g>
      )}

      {currentHop && <Caption at={captionAnchor} text={currentHop.label} />}

      {showPacket && (
        <motion.g style={{ x, y }}>
          {/* A short fade when a new step's packet appears, so the jump
              from where the last step left it doesn't read as a glitch. */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={fade}
          >
            <Packet kind={currentHop ? currentHop.carries : "rest"} />
          </motion.g>
        </motion.g>
      )}
    </>
  );
}

function LiveBalance({
  who,
  from,
  to,
  progress,
}: {
  who: keyof typeof balanceLayout;
  from: number;
  to: number;
  progress: MotionValue<number>;
}) {
  const { pill, deltaSide } = balanceLayout[who];
  const g = balanceGeometry(pill, to, deltaSide);
  // Rendered straight into the text node by Motion: the counter ticks every
  // rupee without React re-rendering.
  const text = useTransform(progress, (p) =>
    formatRupees(Math.round(from + (to - from) * p)),
  );
  // The change label appears as soon as the money starts to move.
  const deltaOpacity = useTransform(progress, [0, 0.08], [0, 1]);
  const delta = to - from;
  const d = delta === 0 ? null : deltaLabel(delta);

  return (
    <g>
      <rect {...g.rect} className={PILL_RECT_CLASS} strokeWidth={1} />
      <motion.text x={pill.x} y={pill.y} {...PILL_TEXT}>
        {text}
      </motion.text>
      {d && (
        <motion.text
          x={g.deltaX}
          y={pill.y}
          textAnchor={g.deltaAnchor}
          {...DELTA_TEXT}
          className={d.className}
          style={{ opacity: deltaOpacity }}
        >
          {d.text}
        </motion.text>
      )}
    </g>
  );
}
