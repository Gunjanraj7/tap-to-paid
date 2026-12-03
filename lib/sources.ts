// Every technical claim in the story traces to one of these public documents.
// The claim-by-claim evidence (quotes + page numbers) is in docs/fact-check.md.

export type SourceId =
  "npciCircular" | "npciSettlement" | "npciUpiPage" | "rbiFailedTxns";

export type Source = {
  publisher: "NPCI" | "RBI";
  title: string;
  /** Circular / document reference, where the publisher gives one. */
  reference?: string;
  /** Publication date as printed in the document (ISO), if it has one. */
  published?: string;
  url: string;
  /** When the content was last checked against this story (ISO). */
  accessed: string;
};

export const sources: Record<SourceId, Source> = {
  npciCircular: {
    publisher: "NPCI",
    title: "UPI Consolidated Circular, Version 1.0",
    reference: "NPCI/UPI/CC/01",
    published: "2026-09-18",
    url: "https://www.npci.org.in/uploads/UPI_Consolidated_Circular_0641e910f7.pdf",
    accessed: "2026-12-04",
  },
  npciSettlement: {
    publisher: "NPCI",
    title: "UPI Settlement Process",
    url: "https://www.npci.org.in/uploads/UPI_Settlement_Process_256f73e1df.pdf",
    accessed: "2026-12-04",
  },
  npciUpiPage: {
    publisher: "NPCI",
    title: "UPI: product overview and FAQs",
    url: "https://www.npci.org.in/product/upi",
    accessed: "2026-12-04",
  },
  rbiFailedTxns: {
    publisher: "RBI",
    title:
      "Harmonisation of Turn Around Time (TAT) and customer compensation for failed transactions using authorised Payment Systems",
    reference: "RBI/2019-20/67, DPSS.CO.PD No.629/02.01.014/2019-20",
    published: "2019-09-20",
    url: "https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=11693",
    accessed: "2026-12-04",
  },
};

/** Display order for the Sources section. */
export const sourceOrder: readonly SourceId[] = [
  "npciCircular",
  "npciSettlement",
  "npciUpiPage",
  "rbiFailedTxns",
];
