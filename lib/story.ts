import { glossary, type GlossaryId } from "./glossary";
import type { SourceId } from "./sources";

/*
 * THE STORY
 *
 * One typed array drives both the text column and the sticky diagram.
 * Editing a chapter means editing data here, never a component.
 *
 * Fact-checking: every technical sentence traces to a source listed in the
 * chapter's `sources`; the claim-by-claim evidence is in docs/fact-check.md.
 * Names, the UPI ID and all balances are fictional.
 */

/* ------------------------------------------------------------------ */
/* Inline text                                                         */
/* ------------------------------------------------------------------ */

export type TermRef = { kind: "term"; id: GlossaryId; text: string };
export type Mono = { kind: "mono"; text: string };
export type Inline = string | TermRef | Mono;
export type Paragraph = readonly Inline[];

/** A glossary term inside copy; defaults to the glossary's own wording. */
export function term(id: GlossaryId, text?: string): TermRef {
  return { kind: "term", id, text: text ?? glossary[id].term };
}

/** Monospaced text: IDs and amounts. */
export function mono(text: string): Mono {
  return { kind: "mono", text };
}

/**
 * Tagged template for a paragraph, so copy reads like prose:
 *   p`Your app reads the ${term("upiId")}.`
 * Only term()/mono() may be interpolated, which TypeScript enforces.
 */
export function p(
  strings: TemplateStringsArray,
  ...tokens: readonly (TermRef | Mono)[]
): Paragraph {
  const out: Inline[] = [];
  strings.forEach((text, i) => {
    if (text) out.push(text);
    const token = tokens[i];
    if (token) out.push(token);
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Diagram state                                                       */
/* ------------------------------------------------------------------ */

export type NodeId =
  "you" | "app" | "yourBank" | "network" | "chaiwalaBank" | "chaiwala" | "rbi";

export type NodeInfo = {
  /** Full name, used in running text such as the cast list. */
  label: string;
  /** Short name drawn on the diagram, where a 360px screen leaves ~80px. */
  diagramLabel: string;
  diagramSublabel?: string;
};

/** Generic labels only: no brands, per the project's branding rule. */
export const nodes: Record<NodeId, NodeInfo> = {
  you: { label: "You", diagramLabel: "You" },
  app: { label: "Your UPI app", diagramLabel: "Your app" },
  yourBank: { label: "Your bank", diagramLabel: "Your bank" },
  network: {
    label: "UPI network (run by NPCI)",
    diagramLabel: "UPI network",
    diagramSublabel: "run by NPCI",
  },
  chaiwalaBank: { label: "Chaiwala’s bank", diagramLabel: "Chaiwala’s bank" },
  chaiwala: { label: "Chaiwala", diagramLabel: "Chai stall" },
  rbi: { label: "Reserve Bank of India", diagramLabel: "RBI" },
};

export type PacketKind =
  | "qr"
  | "lookup"
  | "name"
  | "pin"
  | "debit"
  | "credit"
  | "confirmation"
  | "settlement";

/** One leg of the packet's journey. Hops play in order across the chapter's scroll. */
export type Hop = {
  from: NodeId;
  to: NodeId;
  carries: PacketKind;
  label: string;
};

/** A balance counter animating from one value to another (rupees). */
export type Balance = { from: number; to: number };

export type BadgeKind = "paid" | "declined" | "pending";

/** A status tag pinned to a node. Always icon + text, never colour alone. */
export type Badge = { at: NodeId; kind: BadgeKind; text: string };

export type DiagramState = {
  visible: readonly NodeId[];
  /** Highlighted nodes; a subset of `visible`. */
  active: readonly NodeId[];
  hops: readonly Hop[];
  balances: { you: Balance; chaiwala: Balance };
  /** Where the packet rests when the chapter has no hops. */
  packetAt?: NodeId;
  /** Short text shown on the diagram, e.g. the decoded UPI ID. */
  callout?: string;
  badges?: readonly Badge[];
  /** aria-label for the diagram at this step: the diagram is decorative-plus. */
  summary: string;
};

// Fictional amounts. End balances are derived so the numbers can't drift.
const PAYMENT = 20;
const YOU_START = 1240;
const CHAIWALA_START = 860;
const YOU_END = YOU_START - PAYMENT;
const CHAIWALA_END = CHAIWALA_START + PAYMENT;

// Indian digit grouping (₹1,240; ₹1,00,000), shared with the balance counters.
const rupeeFormat = new Intl.NumberFormat("en-IN");
export const formatRupees = (value: number) => `₹${rupeeFormat.format(value)}`;

const hold = (value: number): Balance => ({ from: value, to: value });
const BEFORE = { you: hold(YOU_START), chaiwala: hold(CHAIWALA_START) };
const AFTER = { you: hold(YOU_END), chaiwala: hold(CHAIWALA_END) };

const PLAYERS: readonly NodeId[] = [
  "you",
  "app",
  "yourBank",
  "network",
  "chaiwalaBank",
];
const EVERYONE: readonly NodeId[] = [...PLAYERS, "chaiwala"];

// Hops reused by the what-if scenarios, so a failure replays the same route.
const PIN_HOPS: readonly Hop[] = [
  { from: "app", to: "network", carries: "pin", label: "Secure PIN block" },
  {
    from: "network",
    to: "yourBank",
    carries: "pin",
    label: "Secure PIN block",
  },
];
const CREDIT_HOP: Hop = {
  from: "network",
  to: "chaiwalaBank",
  carries: "credit",
  label: "Credit ₹20",
};

/* ------------------------------------------------------------------ */
/* Chapters                                                            */
/* ------------------------------------------------------------------ */

export type ChapterId =
  | "hook"
  | "cast"
  | "scan"
  | "whoIsThis"
  | "pin"
  | "debit"
  | "credit"
  | "paid"
  | "settlement"
  | "replay"
  | "whatIf"
  | "recap"
  | "sources";

type ChapterBase = {
  id: ChapterId;
  /** Short name for progress/timeline UI. */
  navLabel: string;
  title: string;
  body: readonly Paragraph[];
  sources: readonly SourceId[];
  diagram: DiagramState | null;
};

export type CastMember = { node: NodeId; role: Paragraph };

export type ScenarioId = "wrongPin" | "lowBalance" | "noResponse";

export type Scenario = {
  id: ScenarioId;
  label: string;
  title: string;
  /**
   * The replay step this scenario replaces: the what-if plays the payment up
   * to this step, then the scenario's own diagram breaks in its place.
   */
  breaksDuring: ChapterId;
  breaksAt: NodeId;
  outcome: "declined" | "pending";
  /** The diagram frozen at the moment it breaks. */
  diagram: DiagramState;
  body: readonly Paragraph[];
  sources: readonly SourceId[];
};

export type QuizOption = { id: string; text: string };

export type QuizQuestion = {
  id: string;
  question: string;
  options: readonly QuizOption[];
  /** id of the correct option (checked at load, see bottom of file). */
  answer: string;
  explanation: Paragraph;
  sources: readonly SourceId[];
};

export type Chapter =
  | (ChapterBase & { kind: "hook" | "story" | "sources" })
  | (ChapterBase & { kind: "cast"; cast: readonly CastMember[] })
  | (ChapterBase & { kind: "replay"; steps: readonly ChapterId[] })
  | (ChapterBase & { kind: "whatIf"; scenarios: readonly Scenario[] })
  | (ChapterBase & {
      kind: "recap";
      steps: readonly Paragraph[];
      quiz: readonly QuizQuestion[];
    });

const UPI_ID = "chaiwala@examplebank";

export const story: readonly Chapter[] = [
  /* 0 ---------------------------------------------------------------- */
  {
    id: "hook",
    kind: "hook",
    navLabel: "Start",
    title: "You scan. You type your PIN. Paid ✓. What just happened?",
    body: [
      p`It all happens in seconds. In that time, your ₹20 passes through five players and a set of rules most people never see.`,
      p`Scroll to follow one ${term("upi")} payment, from the moment you scan to the moment the chaiwala’s phone says “received”.`,
    ],
    sources: ["npciCircular", "npciUpiPage"],
    diagram: {
      visible: ["you", "app", "chaiwala"],
      active: ["app"],
      hops: [],
      balances: BEFORE,
      packetAt: "app",
      summary:
        "A phone pointed at the QR code on a chai stall, with a glowing ₹20 packet.",
    },
  },

  /* 1 ---------------------------------------------------------------- */
  {
    id: "cast",
    kind: "cast",
    navLabel: "The cast",
    title: "Meet the five players",
    body: [p`Every payment like this one involves the same five players.`],
    cast: [
      { node: "you", role: p`Paying ₹20 for a cup of chai.` },
      {
        node: "app",
        role: p`Where you scan and confirm. It comes from a ${term("psp")}, the bank or other UPI member that signed you up, either directly or through a partner app.`,
      },
      {
        node: "yourBank",
        role: p`Holds your account. It checks your PIN and takes the money out.`,
      },
      {
        node: "network",
        role: p`Run by ${term("npci")}. Every UPI payment passes through it, even when both people use the same bank.`,
      },
      {
        node: "chaiwalaBank",
        role: p`Holds the chaiwala’s account and receives the money.`,
      },
    ],
    sources: ["npciCircular"],
    diagram: {
      visible: EVERYONE,
      active: PLAYERS,
      hops: [],
      balances: BEFORE,
      summary:
        "Five players appear on a map: you, your UPI app, your bank, the UPI network and the chaiwala’s bank.",
    },
  },

  /* 2 ---------------------------------------------------------------- */
  {
    id: "scan",
    kind: "story",
    navLabel: "Scan",
    title: "The QR code is an address",
    body: [
      p`The QR code stuck to the stall is a ${term("staticQr")}: the chaiwala’s payment details, printed once and reused for every customer.`,
      p`Your app reads it and finds the chaiwala’s ${term("upiId")}, ${mono(UPI_ID)}. Think of it as an address for money. The part after the @ names the ${term("psp", "PSP")} that issued it.`,
    ],
    sources: ["npciCircular", "npciUpiPage"],
    diagram: {
      visible: EVERYONE,
      active: ["app", "chaiwala"],
      hops: [{ from: "chaiwala", to: "app", carries: "qr", label: "Scan" }],
      balances: BEFORE,
      callout: UPI_ID,
      summary: `Your app reads the stall’s QR code, which decodes into the UPI ID ${UPI_ID}.`,
    },
  },

  /* 3 ---------------------------------------------------------------- */
  {
    id: "whoIsThis",
    kind: "story",
    navLabel: "Who is this?",
    title: "Who is this, really?",
    body: [
      p`Your app isn’t allowed to show the name stored inside a QR code as the person you’re paying. It has to ask.`,
      p`So the request travels through the UPI network to the chaiwala’s bank, which issued ${mono(UPI_ID)} in our story. The bank answers with the name from its own records: the name on the account, or a verified shop name.`,
      p`Your app shows you that name, together with the amount, before it asks for your PIN.`,
    ],
    sources: ["npciCircular"],
    diagram: {
      visible: EVERYONE,
      active: ["app", "network", "chaiwalaBank"],
      hops: [
        {
          from: "app",
          to: "network",
          carries: "lookup",
          label: "Who is this?",
        },
        {
          from: "network",
          to: "chaiwalaBank",
          carries: "lookup",
          label: "Who is this?",
        },
        {
          from: "chaiwalaBank",
          to: "network",
          carries: "name",
          label: "Verified name",
        },
        {
          from: "network",
          to: "app",
          carries: "name",
          label: "Verified name",
        },
      ],
      balances: BEFORE,
      summary:
        "A lookup travels from your app through the UPI network to the chaiwala’s bank, and the verified name travels back.",
    },
  },

  /* 4 ---------------------------------------------------------------- */
  {
    id: "pin",
    kind: "story",
    navLabel: "Your PIN",
    title: "Your PIN goes to your bank. Only your bank.",
    body: [
      p`Now you type your ${term("upiPin")}, 4 to 6 digits, into the ${term("commonLibrary")}: the secure UPI screen built into every UPI app. The app itself does not store or read your PIN.`,
      p`UPI checks two things. The first is your phone: when you signed up, the app was tied to the mobile number linked to your bank. The second is your PIN.`,
      p`The PIN travels in a secure credentials block made for this one payment, to the one player whose job is to check it: your bank. Not the app. Not the network.`,
      p`One exception: new UPI users get ${term("upiLite")} switched on at sign-up, with their consent, and payments under ₹500 then come from that small balance on the phone, without a PIN. This story follows a regular UPI payment, straight from your bank account.`,
    ],
    sources: ["npciCircular", "npciUpiPage"],
    diagram: {
      visible: EVERYONE,
      active: ["app", "network", "yourBank"],
      hops: PIN_HOPS,
      balances: BEFORE,
      summary:
        "Your PIN, locked inside a shield, travels from your app through the UPI network to your bank.",
    },
  },

  /* 5 ---------------------------------------------------------------- */
  {
    id: "debit",
    kind: "story",
    navLabel: "Debit",
    title: "₹20 leaves your account",
    body: [
      p`Your bank checks the PIN. It matches, and there’s enough money in the account, so the bank debits ₹20 and reports back to the network.`,
      p`In UPI’s terms, your bank is the ${term("remitterBank")}: the bank the money comes from.`,
    ],
    sources: ["npciCircular"],
    diagram: {
      visible: EVERYONE,
      active: ["yourBank", "network"],
      hops: [
        {
          from: "yourBank",
          to: "network",
          carries: "debit",
          label: "Debited ₹20",
        },
      ],
      balances: {
        you: { from: YOU_START, to: YOU_END },
        chaiwala: hold(CHAIWALA_START),
      },
      summary: `Your bank debits ₹20. Your balance ticks down from ${formatRupees(YOU_START)} to ${formatRupees(YOU_END)}.`,
    },
  },

  /* 6 ---------------------------------------------------------------- */
  {
    id: "credit",
    kind: "story",
    navLabel: "Credit",
    title: "₹20 lands with the chaiwala",
    body: [
      p`The network tells the chaiwala’s bank to credit ₹20. That bank is the ${term("beneficiaryBank")}, and it has to answer within 15 seconds.`,
      p`For a small shop like this one, the money goes straight into the chaiwala’s own account, in real time.`,
    ],
    sources: ["npciCircular"],
    diagram: {
      visible: EVERYONE,
      active: ["network", "chaiwalaBank"],
      hops: [CREDIT_HOP],
      balances: {
        you: hold(YOU_END),
        chaiwala: { from: CHAIWALA_START, to: CHAIWALA_END },
      },
      summary: `The chaiwala’s bank credits ₹20. The chaiwala’s balance ticks up from ${formatRupees(CHAIWALA_START)} to ${formatRupees(CHAIWALA_END)}.`,
    },
  },

  /* 7 ---------------------------------------------------------------- */
  {
    id: "paid",
    kind: "story",
    navLabel: "Paid",
    title: "Paid ✓",
    body: [
      p`Confirmations fly back out. Your app shows “Paid ✓”, and the chaiwala is notified too: banks have to notify people of every UPI debit and credit.`,
      p`Many stalls also have a little speaker that reads each payment out loud: “₹20 received.”`,
      p`Every UPI payment makes this same trip through the network, at any hour, including Sundays and bank holidays.`,
    ],
    sources: ["npciCircular", "npciUpiPage"],
    diagram: {
      visible: EVERYONE,
      active: ["app", "chaiwala"],
      hops: [
        {
          from: "network",
          to: "app",
          carries: "confirmation",
          label: "Paid ✓",
        },
        {
          from: "chaiwalaBank",
          to: "chaiwala",
          carries: "confirmation",
          label: "₹20 received",
        },
      ],
      balances: AFTER,
      badges: [
        { at: "app", kind: "paid", text: "Paid" },
        { at: "chaiwala", kind: "paid", text: "₹20 received" },
      ],
      summary:
        "Both phones light up: yours shows Paid, and the stall’s speaker announces ₹20 received.",
    },
  },

  /* 8 ---------------------------------------------------------------- */
  {
    id: "settlement",
    kind: "story",
    navLabel: "Settlement",
    title: "Plot twist: the banks haven’t paid each other yet",
    body: [
      p`Your bank hasn’t actually sent ₹20 to the chaiwala’s bank. Not yet.`,
      p`Banks don’t move money between themselves for every single payment. Instead, for each ${term("settlement")} cycle, UPI adds up all of a bank’s payments in and out and works out one net amount: what that bank owes, or is owed, overall.`,
      p`Then ${term("npci", "NPCI")}, acting as the settlement agency, moves just those net amounts between the banks’ settlement accounts at the Reserve Bank of India. It does this 10 times a day, and once a cycle is netted, the settlement is final.`,
      p`So the chaiwala’s bank paid the chaiwala straight away, and it collects from your bank at the next settlement, together with every other payment in that cycle.`,
    ],
    sources: ["npciCircular", "npciSettlement"],
    diagram: {
      visible: [...EVERYONE, "rbi"],
      active: ["yourBank", "rbi", "chaiwalaBank"],
      hops: [
        {
          from: "yourBank",
          to: "rbi",
          carries: "settlement",
          label: "Net amount owed",
        },
        {
          from: "rbi",
          to: "chaiwalaBank",
          carries: "settlement",
          label: "Net amount due",
        },
      ],
      balances: AFTER,
      summary:
        "Many small payment packets merge into one net transfer between the banks’ settlement accounts at the Reserve Bank of India.",
    },
  },

  /* 9 ---------------------------------------------------------------- */
  {
    id: "replay",
    kind: "replay",
    navLabel: "Replay",
    title: "Watch it again, slowly",
    body: [
      p`Here’s the whole trip again, step by step. Play it slowly, or drag the timeline to any moment.`,
    ],
    steps: ["scan", "whoIsThis", "pin", "debit", "credit", "paid"],
    sources: [],
    diagram: {
      visible: EVERYONE,
      active: PLAYERS,
      hops: [],
      balances: BEFORE,
      packetAt: "app",
      summary:
        "The full journey replays at the speed you choose, with each step labelled.",
    },
  },

  /* 10 --------------------------------------------------------------- */
  {
    id: "whatIf",
    kind: "whatIf",
    navLabel: "What if…?",
    title: "What if it goes wrong?",
    body: [
      p`Most payments go through. When one doesn’t, it stops at a specific point, and what happens next depends on where. Pick a scenario.`,
    ],
    scenarios: [
      {
        id: "wrongPin",
        label: "Wrong PIN",
        title: "Your bank rejects the PIN",
        breaksDuring: "pin",
        breaksAt: "yourBank",
        outcome: "declined",
        diagram: {
          visible: EVERYONE,
          active: ["yourBank"],
          hops: PIN_HOPS,
          balances: BEFORE,
          badges: [{ at: "yourBank", kind: "declined", text: "Wrong PIN" }],
          summary:
            "Your PIN reaches your bank, which rejects it. The payment stops there and your balance stays the same.",
        },
        body: [
          p`Your bank checks the PIN and it doesn’t match, so the payment fails right there. No money leaves your account.`,
          p`Get it wrong several times and your bank may temporarily block UPI payments from your account. How many tries you get varies from bank to bank.`,
        ],
        sources: ["npciUpiPage", "npciCircular"],
      },
      {
        id: "lowBalance",
        label: "Not enough balance",
        title: "Your bank can’t take ₹20",
        breaksDuring: "pin",
        breaksAt: "yourBank",
        outcome: "declined",
        diagram: {
          visible: EVERYONE,
          active: ["yourBank"],
          hops: PIN_HOPS,
          balances: BEFORE,
          badges: [{ at: "yourBank", kind: "declined", text: "Declined" }],
          summary:
            "Your PIN reaches your bank, but there isn’t ₹20 in the account. The payment is declined and nothing is debited.",
        },
        body: [
          p`The PIN is right, but the account doesn’t have ₹20 in it. Your bank declines the payment and nothing is debited.`,
          p`The chaiwala’s bank is never asked to credit anything.`,
        ],
        sources: ["npciCircular"],
      },
      {
        id: "noResponse",
        label: "Bank doesn’t respond",
        title: "The payment goes pending",
        breaksDuring: "credit",
        breaksAt: "chaiwalaBank",
        outcome: "pending",
        diagram: {
          visible: EVERYONE,
          active: ["chaiwalaBank", "app"],
          hops: [CREDIT_HOP],
          balances: {
            you: hold(YOU_END),
            chaiwala: hold(CHAIWALA_START),
          },
          badges: [
            { at: "chaiwalaBank", kind: "pending", text: "No reply" },
            { at: "app", kind: "pending", text: "Pending" },
          ],
          summary: `Your bank has already debited ₹20, but the chaiwala’s bank doesn’t reply to the credit request. Your app shows the payment as pending until it is completed or reversed.`,
        },
        body: [
          p`Your bank has taken the ₹20, but the chaiwala’s bank doesn’t answer in time. Your app shows the payment as ${term("pending")}.`,
          p`UPI doesn’t just wait. It automatically asks the banks for the payment’s status, and they must either complete the credit or reverse the debit.`,
          p`If the money can’t reach the chaiwala, it comes back to you by ${term("autoReversal")}. The Reserve Bank of India sets the outer limit: for a payment to a shop, the reversal must happen within 5 days of the payment. If the bank is later than that, it has to pay you ₹100 for every day of delay, without you having to complain.`,
        ],
        sources: ["npciCircular", "rbiFailedTxns"],
      },
    ],
    sources: ["npciCircular", "npciUpiPage", "rbiFailedTxns"],
    diagram: {
      visible: EVERYONE,
      active: PLAYERS,
      hops: [],
      balances: BEFORE,
      packetAt: "app",
      summary:
        "The journey replays and stops at the point where the chosen failure happens.",
    },
  },

  /* 11 --------------------------------------------------------------- */
  {
    id: "recap",
    kind: "recap",
    navLabel: "Recap",
    title: "The whole trip, in six steps",
    body: [p`Six steps, five players, one cup of chai.`],
    steps: [
      p`Scan: the QR code gives your app the chaiwala’s UPI ID.`,
      p`Who is this: the chaiwala’s bank confirms the real name.`,
      p`PIN: you authorise the payment, and only your bank checks the PIN.`,
      p`Debit: your bank takes ₹20 out of your account.`,
      p`Credit: the chaiwala’s bank puts ₹20 in, in real time.`,
      p`Paid: both sides are notified. The banks settle up later, in net amounts.`,
    ],
    quiz: [
      {
        id: "whoChecksPin",
        question: "Who checks your UPI PIN?",
        options: [
          { id: "app", text: "Your UPI app" },
          { id: "network", text: "The UPI network" },
          { id: "bank", text: "Your bank" },
          { id: "chaiwalaBank", text: "The chaiwala’s bank" },
        ],
        answer: "bank",
        explanation: p`Your bank. UPI’s rules make the payer’s bank responsible for checking the PIN, and the app doesn’t store or read it.`,
        sources: ["npciCircular", "npciUpiPage"],
      },
      {
        id: "settledYet",
        question:
          "When the chaiwala’s phone says “₹20 received”, has your bank already paid the chaiwala’s bank?",
        options: [
          {
            id: "yes",
            text: "Yes, the money moved between the banks instantly",
          },
          { id: "no", text: "No, the banks settle up later, in net amounts" },
        ],
        answer: "no",
        explanation: p`Not yet. The chaiwala is paid in real time, but the banks settle with each other in batches: one net amount per bank, 10 times a day.`,
        sources: ["npciCircular", "npciSettlement"],
      },
      {
        id: "pendingRefund",
        question:
          "₹20 left your account, but the payment to the shop never completed. What happens?",
        options: [
          { id: "lost", text: "The money is lost" },
          { id: "cash", text: "The chaiwala has to refund you in cash" },
          {
            id: "reversal",
            text: "It is reversed to your account automatically",
          },
        ],
        answer: "reversal",
        explanation: p`It is reversed automatically. For a payment to a shop, RBI’s outer limit is 5 days, and the bank pays ₹100 a day if it is late.`,
        sources: ["rbiFailedTxns"],
      },
    ],
    sources: ["npciCircular", "npciSettlement", "rbiFailedTxns"],
    diagram: {
      visible: EVERYONE,
      active: PLAYERS,
      hops: [],
      balances: AFTER,
      badges: [
        { at: "app", kind: "paid", text: "Paid" },
        { at: "chaiwala", kind: "paid", text: "₹20 received" },
      ],
      summary:
        "A static summary map of the full journey: scan, who is this, PIN, debit, credit, paid.",
    },
  },

  /* 12 --------------------------------------------------------------- */
  {
    id: "sources",
    kind: "sources",
    navLabel: "Sources",
    title: "Sources",
    body: [
      p`Every technical claim in this story comes from public documents published by NPCI and the Reserve Bank of India. The simplifications are ours.`,
      p`The chaiwala, the UPI ID ${mono(UPI_ID)} and all the balances are made up for the story.`,
    ],
    sources: [],
    diagram: null,
  },
];

/**
 * The closing card after the quiz. Not a chapter: it has no diagram step
 * and no sources, because it only restates what the chapters already said.
 */
export const ending = {
  eyebrow: "The end",
  // No-break space: “Paid ✓” must never split across two lines.
  title: "Now you know what “Paid\u00a0✓” means.",
  body: [
    p`Five players, a few seconds, and the banks settle up later. Next time you scan to pay for chai, you’ll know the trip your ₹20 takes.`,
    p`Know someone who pays with a scan every day? Send it their way.`,
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Helpers + load-time checks                                          */
/* ------------------------------------------------------------------ */

/** Glossary terms used in a chapter, derived from its copy (no second list to keep in sync). */
export function chapterTerms(chapter: Chapter): GlossaryId[] {
  const paragraphs: Paragraph[] = [...chapter.body];
  if (chapter.kind === "cast")
    paragraphs.push(...chapter.cast.map((c) => c.role));
  if (chapter.kind === "whatIf")
    chapter.scenarios.forEach((s) => paragraphs.push(...s.body));
  if (chapter.kind === "recap") {
    paragraphs.push(...chapter.steps);
    chapter.quiz.forEach((q) => paragraphs.push(q.explanation));
  }
  const ids = paragraphs
    .flat()
    .filter(
      (inline): inline is TermRef =>
        typeof inline !== "string" && inline.kind === "term",
    )
    .map((t) => t.id);
  return [...new Set(ids)];
}

export function getChapter(id: ChapterId): Chapter {
  const chapter = story.find((c) => c.id === id);
  if (!chapter) throw new Error(`Unknown chapter "${id}" in lib/story.ts`);
  return chapter;
}

/* ------------------------------------------------------------------ */
/* Scroll steps                                                        */
/* ------------------------------------------------------------------ */

export type StepId = ChapterId | ScenarioId;

/** One stop of the scroll story: a block of text and the diagram beside it. */
export type Step = {
  id: StepId;
  chapterId: ChapterId;
  navLabel: string;
  diagram: DiagramState;
};

function chapterStep(chapter: Chapter): Step | null {
  return chapter.diagram
    ? {
        id: chapter.id,
        chapterId: chapter.id,
        navLabel: chapter.navLabel,
        diagram: chapter.diagram,
      }
    : null;
}

/**
 * The scroll story's steps, in reading order: every chapter that has a
 * diagram. Derived, never typed out, so it can't drift from the chapters.
 */
export const steps: readonly Step[] = story.flatMap(
  (c) => chapterStep(c) ?? [],
);

const replayChapter = story.find(
  (c): c is Extract<Chapter, { kind: "replay" }> => c.kind === "replay",
);

/** The replay's timeline: the payment's main steps, in order. */
export const replaySteps: readonly Step[] = (
  replayChapter?.steps ?? []
).flatMap((id) => chapterStep(getChapter(id)) ?? []);

/** Every what-if replays from here: scan and lookup are the same for all. */
const WHAT_IF_FROM: ChapterId = "pin";

/**
 * A what-if's timeline: the replay from the PIN step up to the step where
 * this scenario breaks, then the scenario's own diagram in that step's place.
 */
export function scenarioSteps(scenario: Scenario): Step[] {
  const ids = replaySteps.map((s) => s.id);
  const before = replaySteps.slice(
    ids.indexOf(WHAT_IF_FROM),
    ids.indexOf(scenario.breaksDuring),
  );
  return [
    ...before,
    {
      id: scenario.id,
      chapterId: "whatIf",
      navLabel: scenario.label,
      diagram: scenario.diagram,
    },
  ];
}

export function stepIndex(id: StepId): number {
  const index = steps.findIndex((s) => s.id === id);
  if (index < 0) throw new Error(`lib/story.ts: no scroll step "${id}"`);
  return index;
}

// Mistakes in the data fail the build instead of shipping a broken story.
(function validateStory() {
  const ids = story.map((c) => c.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error("lib/story.ts: duplicate chapter id");
  }
  // Everything a diagram points at must be on screen.
  const checkDiagram = (where: string, d: DiagramState) => {
    const visible = new Set(d.visible);
    const used: [string, NodeId][] = [
      ...d.active.map((n): [string, NodeId] => ["highlights", n]),
      ...d.hops.flatMap((h): [string, NodeId][] => [
        ["sends a packet from", h.from],
        ["sends a packet to", h.to],
      ]),
      ...(d.badges ?? []).map((b): [string, NodeId] => ["badges", b.at]),
      ...(d.packetAt
        ? [["rests the packet on", d.packetAt] as [string, NodeId]]
        : []),
    ];
    for (const [verb, node] of used) {
      if (!visible.has(node)) {
        throw new Error(
          `lib/story.ts: "${where}" ${verb} hidden node "${node}"`,
        );
      }
    }
  };
  for (const chapter of story) {
    if (chapter.diagram) checkDiagram(chapter.id, chapter.diagram);
    if (chapter.kind === "whatIf") {
      chapter.scenarios.forEach((s) => checkDiagram(s.id, s.diagram));
    }
    if (chapter.kind === "replay") chapter.steps.forEach(getChapter);
    if (chapter.kind === "whatIf") {
      // A scenario must break during a replay step at or after the PIN.
      const ids = replaySteps.map((r) => r.id);
      for (const sc of chapter.scenarios) {
        if (ids.indexOf(sc.breaksDuring) < ids.indexOf(WHAT_IF_FROM)) {
          throw new Error(
            `lib/story.ts: scenario "${sc.id}" breaks during "${sc.breaksDuring}", which is not a replay step from "${WHAT_IF_FROM}" on`,
          );
        }
      }
    }
    if (chapter.kind === "recap") {
      for (const q of chapter.quiz) {
        if (!q.options.some((o) => o.id === q.answer)) {
          throw new Error(
            `lib/story.ts: quiz "${q.id}" has no option "${q.answer}"`,
          );
        }
      }
    }
  }
})();
