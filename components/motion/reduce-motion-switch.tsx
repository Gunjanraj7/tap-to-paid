"use client";

import { Switch } from "radix-ui";
import { useId } from "react";
import { setReduceMotion, useReducedMotion } from "./motion-preference";

/*
 * The in-page "Reduce motion" switch, for readers who haven't set the OS
 * preference (or want to differ from it on this site). The whole label is
 * the click target, so it meets the 44px touch size. The thumb's position,
 * not only its colour, shows the state; it moves without a transition.
 */
export function ReduceMotionSwitch() {
  const reduced = useReducedMotion();
  const id = useId();

  return (
    <div className="flex min-h-11 items-center gap-3">
      <label htmlFor={id} className="cursor-pointer text-sm select-none">
        Reduce motion
      </label>
      <Switch.Root
        id={id}
        checked={reduced}
        onCheckedChange={setReduceMotion}
        className="group relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-pill border-2 border-ink-muted bg-paper data-[state=checked]:border-network data-[state=checked]:bg-network"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-pill bg-ink-muted data-[state=checked]:translate-x-[1.375rem] data-[state=checked]:bg-paper" />
      </Switch.Root>
    </div>
  );
}
