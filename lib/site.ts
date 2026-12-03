// Site identity lives in one place so the footer, metadata and (later) the
// OG image can't drift apart.
export const site = {
  name: "Tap to Paid",
  tagline: "What really happens in the few seconds after you pay ₹20 for chai",
  description:
    "A scroll-driven interactive story that follows a single ₹20 chai payment from your phone, through the banks and the UPI network, and back to a “Paid ✓” screen.",
  author: {
    // TODO(owner): replace placeholders with your real name and links.
    name: "Your Name",
    portfolioUrl: "#",
    githubUrl: "https://github.com/",
  },
  disclaimer:
    "Independent explainer. Not affiliated with NPCI or any bank or app.",
} as const;
