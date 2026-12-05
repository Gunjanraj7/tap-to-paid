// Code excerpts shown on /making-of. Kept beside the page, not pulled from
// the source files at build time: an excerpt is trimmed to what the
// paragraph around it explains. Keep them in step with the real code.

export const chapterSnippet = String.raw`
// lib/story.ts: one chapter of the story (copy shortened)
{
  id: "debit",
  kind: "story",
  navLabel: "Debit",
  title: "₹20 leaves your account",
  body: [
    p${"`"}Your bank checks the PIN. It matches, …${"`"},
    p${"`"}In UPI’s terms, your bank is the ${"${"}term("remitterBank")}: …${"`"},
  ],
  sources: ["npciCircular"],
  diagram: {
    visible: EVERYONE,
    active: ["yourBank", "network"],
    hops: [
      { from: "yourBank", to: "network", carries: "debit", label: "Debited ₹20" },
    ],
    balances: {
      you: { from: YOU_START, to: YOU_END },
      chaiwala: hold(CHAIWALA_START),
    },
    summary: "Your bank debits ₹20. Your balance ticks down …",
  },
}
`;

export const scrollSnippet = String.raw`
// components/story/scroll-story.tsx: each step's text block
// 0 when its top reaches the reading line, 1 when its bottom does
const { scrollYProgress } = useScroll({
  target: ref,
  offset: [${"`"}start ${"${"}line}${"`"}, ${"`"}end ${"${"}line}${"`"}],
});
useMotionValueEvent(scrollYProgress, "change", (v) =>
  story?.report(index, v),
);
`;

export const transformSnippet = String.raw`
// components/diagram/live-diagram.tsx (simplified)
// progress → how much of this hop's line is drawn
const drawn = useTransform(progress, (p) => hopProgressAt(count, p, index));
<motion.path d={d} style={{ pathLength: drawn }} />

// progress → where the packet is, by distance along the curves
const x = useTransform(progress, (p) => packetPoint(routes, p).x);
const y = useTransform(progress, (p) => packetPoint(routes, p).y);
<motion.g style={{ x, y }}>
  <Packet kind={currentHop.carries} />
</motion.g>
`;
