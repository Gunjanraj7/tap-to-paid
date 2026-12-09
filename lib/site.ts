// Site identity lives in one place so the footer, metadata and (later) the
// OG image can't drift apart.
export const site = {
  name: "Tap to Paid",
  tagline: "What really happens in the few seconds after you pay ₹20 for chai",
  description:
    "A scroll-driven interactive story that follows a single ₹20 chai payment from your phone, through the banks and the UPI network, and back to a “Paid ✓” screen.",
  author: {
    name: "Gunjanraj",
    // No portfolio site yet: the footer shows "Part of my portfolio" as
    // plain text until this is set to a URL.
    portfolioUrl: null as string | null,
    githubUrl: "https://github.com/Gunjanraj7",
  },
  /** Shown near the top of the story, for readers who came for the craft. */
  makingOfPrompt: "Here for the design and code?",
  disclaimer:
    "Independent explainer. Not affiliated with NPCI or any bank or app.",
} as const;
