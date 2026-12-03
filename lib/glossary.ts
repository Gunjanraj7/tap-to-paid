import type { SourceId } from "./sources";

// Short definitions shown when a reader taps an underlined term (Phase 5:
// popovers). Plain language first; every definition traces to a source.

export type GlossaryId =
  | "upi"
  | "npci"
  | "upiId"
  | "psp"
  | "staticQr"
  | "upiPin"
  | "upiLite"
  | "commonLibrary"
  | "remitterBank"
  | "beneficiaryBank"
  | "settlement"
  | "pending"
  | "autoReversal";

export type GlossaryEntry = {
  term: string;
  /** Longer name or alias, e.g. the acronym's expansion. */
  aka?: string;
  definition: string;
  sources: readonly SourceId[];
};

export const glossary: Record<GlossaryId, GlossaryEntry> = {
  upi: {
    term: "UPI",
    aka: "Unified Payments Interface",
    definition:
      "India’s real-time system for paying straight from one bank account to another using a phone. It is developed and operated by NPCI.",
    sources: ["npciCircular", "npciUpiPage"],
  },
  npci: {
    term: "NPCI",
    aka: "National Payments Corporation of India",
    definition:
      "The authorised operator of UPI under the Payment and Settlement Systems Act, 2007. It processes UPI payments and runs the settlement between banks.",
    sources: ["npciCircular"],
  },
  upiId: {
    term: "UPI ID",
    aka: "VPA, Virtual Payment Address",
    definition:
      "A unique ID such as name@psp. It is issued by a PSP and used to route payments to the bank account linked to it.",
    sources: ["npciCircular"],
  },
  psp: {
    term: "PSP",
    aka: "Payment Service Provider",
    definition:
      "A bank or other UPI member that signs you up for UPI, issues your UPI ID and processes your payments, through its own app or a partner app.",
    sources: ["npciCircular"],
  },
  staticQr: {
    term: "static QR",
    definition:
      "A QR code holding the payee’s payment details that is printed once and reused for every payment. A dynamic QR is generated for a single payment.",
    sources: ["npciCircular", "npciUpiPage"],
  },
  upiPin: {
    term: "UPI PIN",
    definition:
      "A 4 to 6 digit passcode you set when you first register on a UPI app. It authorises payments. The app does not store or read it; your bank checks it.",
    sources: ["npciUpiPage", "npciCircular"],
  },
  upiLite: {
    term: "UPI LITE",
    definition:
      "A small balance kept on your phone, topped up from your bank account, for low-value payments without the UPI PIN. Apps switch it on for new users at sign-up, with consent, and use it for payments under ₹500.",
    sources: ["npciCircular"],
  },
  commonLibrary: {
    term: "Common Library",
    definition:
      "The UPI component inside every UPI app that handles authentication. It is where you type your UPI PIN.",
    sources: ["npciCircular"],
  },
  remitterBank: {
    term: "remitter bank",
    definition:
      "The payer’s bank. It holds the account the money comes from, checks the payer’s UPI PIN and debits the account.",
    sources: ["npciCircular"],
  },
  beneficiaryBank: {
    term: "beneficiary bank",
    definition:
      "The bank that holds the recipient’s account and receives the money.",
    sources: ["npciCircular"],
  },
  settlement: {
    term: "settlement",
    definition:
      "When banks actually pay each other. UPI nets each bank’s payments into one amount per cycle and settles it through the banks’ accounts at the Reserve Bank of India, in 10 cycles a day.",
    sources: ["npciCircular", "npciSettlement"],
  },
  pending: {
    term: "pending",
    definition:
      "A payment whose final result hasn’t come back yet, for example because a bank didn’t answer in time. UPI automatically asks the banks to finish it or reverse it.",
    sources: ["npciCircular"],
  },
  autoReversal: {
    term: "auto-reversal",
    definition:
      "Money put back in your account automatically when a payment fails after the debit. RBI sets the deadline, and the bank pays ₹100 a day if it is late.",
    sources: ["rbiFailedTxns"],
  },
};
