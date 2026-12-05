// A short code excerpt. No syntax highlighter: excerpts are a few lines, and
// a highlighting library would cost more than it adds. Long lines scroll
// sideways on phones, so the block is focusable for keyboard scrolling and
// named by its caption.
export function CodeBlock({ label, code }: { label: string; code: string }) {
  const captionId = `code-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <figure className="grid max-w-[52rem] gap-2">
      <pre
        tabIndex={0}
        aria-labelledby={captionId}
        className="overflow-x-auto rounded-card bg-ink p-5 text-xs leading-relaxed text-paper md:text-sm"
      >
        <code className="font-mono">{code.trim()}</code>
      </pre>
      <figcaption id={captionId} className="font-mono text-xs text-ink-muted">
        {label}
      </figcaption>
    </figure>
  );
}
