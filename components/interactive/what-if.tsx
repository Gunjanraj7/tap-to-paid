"use client";

import { ToggleGroup } from "radix-ui";
import { useMemo, useState } from "react";
import { ScenarioText } from "@/components/story/scenario-text";
import { buttonStyles } from "@/components/ui/button";
import { scenarioSteps, stepIndex, type Scenario } from "@/lib/story";
import { Player } from "./player";

/*
 * The "What if…?" switcher. Picking a failure replays the payment from the
 * PIN and breaks it where that failure happens. Before the reader picks,
 * the first scenario shows its final frame (the break), still and silent:
 * nothing plays until someone asks it to.
 */
export function WhatIf({ scenarios }: { scenarios: readonly Scenario[] }) {
  const [selectedId, setSelectedId] = useState(scenarios[0]?.id);
  const [picked, setPicked] = useState(false);
  const scenario = scenarios.find((s) => s.id === selectedId) ?? scenarios[0];
  const timeline = useMemo(
    () => (scenario ? scenarioSteps(scenario) : []),
    [scenario],
  );
  if (!scenario) return null;

  return (
    <div className="mt-8 grid gap-8">
      <ToggleGroup.Root
        type="single"
        value={scenario.id}
        onValueChange={(value) => {
          const next = scenarios.find((s) => s.id === value);
          // Radix lets a single toggle be switched off; keep one selected.
          if (!next) return;
          setSelectedId(next.id);
          setPicked(true);
        }}
        aria-label="Choose what goes wrong"
        className="flex flex-wrap gap-2"
      >
        {scenarios.map((s) => (
          <ToggleGroup.Item
            key={s.id}
            value={s.id}
            className={buttonStyles.toggle}
          >
            {s.label}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>

      <ScenarioText scenario={scenario} />

      {/* Keyed by scenario: a new pick starts a fresh timeline. */}
      <Player
        key={scenario.id}
        owner={stepIndex("whatIf")}
        steps={timeline}
        label={`Replay: ${scenario.label}`}
        startAtEnd={!picked}
        autoPlay={picked}
      />
    </div>
  );
}
