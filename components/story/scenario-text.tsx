import { CircleX, Clock } from "lucide-react";
import type { Scenario } from "@/lib/story";
import { RichText } from "./rich-text";

/** One what-if scenario's explanation. */
export function ScenarioText({ scenario }: { scenario: Scenario }) {
  // Icon + text, never colour alone, for the outcome.
  const Icon = scenario.outcome === "declined" ? CircleX : Clock;
  const outcomeText =
    scenario.outcome === "declined" ? "Declined" : "Pending, then reversed";
  const tone = scenario.outcome === "declined" ? "text-danger" : "text-pending";

  return (
    <article aria-labelledby={`scenario-${scenario.id}`}>
      <h3
        id={`scenario-${scenario.id}`}
        className="text-display-md font-medium"
      >
        {scenario.title}
      </h3>
      <p className={`mt-3 flex items-center gap-2 font-medium ${tone}`}>
        <Icon aria-hidden="true" className="size-5" />
        {outcomeText}
      </p>
      <div className="mt-4 grid gap-4 text-lg">
        {scenario.body.map((paragraph, i) => (
          <p key={i}>
            <RichText paragraph={paragraph} />
          </p>
        ))}
      </div>
    </article>
  );
}
