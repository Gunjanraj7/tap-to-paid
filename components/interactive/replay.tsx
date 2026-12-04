"use client";

import { replaySteps, stepIndex } from "@/lib/story";
import { Player } from "./player";

/** The replay chapter's player: the whole payment, step by step. */
export function Replay() {
  return (
    <Player
      owner={stepIndex("replay")}
      steps={replaySteps}
      label="Replay the payment"
    />
  );
}
