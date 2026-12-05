import { Diagram } from "@/components/diagram/diagram";
import { steps, type StepId } from "@/lib/story";

const PROGRESS = [0, 0.2, 0.4, 0.6, 0.8, 1] as const;

// One step at six values of its 0–1 progress. The live diagram gets the same
// number from scroll (or the replay player) and draws exactly these frames;
// here the pure Diagram renders them as stills.
export function Filmstrip({ stepId }: { stepId: StepId }) {
  const step = steps.find((s) => s.id === stepId);
  if (!step) throw new Error(`Filmstrip: no step "${stepId}"`);

  return (
    <figure className="grid gap-3">
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PROGRESS.map((p) => (
          <li
            key={p}
            className="grid gap-2 rounded-card border border-ink/15 bg-paper-deep p-2"
          >
            {/* Six near-identical frames would read the same summary six
                times; the figcaption describes the strip once instead. */}
            <div aria-hidden="true">
              <Diagram state={step.diagram} progress={p} />
            </div>
            <span className="text-center font-mono text-xs text-ink-muted">
              progress {p.toFixed(1)}
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="max-w-measure text-sm text-ink-muted">
        The “{step.navLabel}” step at six points of its progress. The line draws
        itself, the packet rides its tip and the balance ticks down, all from
        that one number.
      </figcaption>
    </figure>
  );
}
