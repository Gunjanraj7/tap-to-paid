"use client";

import { Popover } from "radix-ui";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { glossary, type GlossaryId } from "@/lib/glossary";

const OPEN_DELAY = 200; // ms: a mouse passing over a term shouldn't flash cards
const CLOSE_DELAY = 250; // ms: time to move the pointer from term to card

/*
 * An underlined term with a definition card.
 *
 * - Tap, click, Enter or Space: opens the card and moves focus into it
 *   (Radix Popover). Escape or clicking outside closes it and returns focus.
 * - Mouse hover: opens a preview after a short delay, without stealing
 *   focus, and closes when the pointer leaves term and card. Clicking a
 *   hover-opened term keeps it open instead of toggling it shut.
 */
export function GlossaryTerm({
  id,
  children,
}: {
  id: GlossaryId;
  children: string;
}) {
  const entry = glossary[id];
  const [open, setOpen] = useState(false);
  const openedByHover = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const titleId = useId();
  const definitionId = useId();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (open) return;
    timer.current = window.setTimeout(() => {
      openedByHover.current = true;
      setOpen(true);
    }, OPEN_DELAY);
  };

  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (!openedByHover.current) return;
    timer.current = window.setTimeout(() => {
      openedByHover.current = false;
      setOpen(false);
    }, CLOSE_DELAY);
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        window.clearTimeout(timer.current);
        openedByHover.current = false;
        setOpen(next);
      }}
    >
      <Popover.Trigger
        className="cursor-help text-left underline decoration-ink-muted decoration-dotted decoration-2 underline-offset-4 hover:decoration-accent-ink"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onClick={(e) => {
          if (openedByHover.current) {
            // Already open from hover: pin it, don't toggle it closed.
            e.preventDefault();
            window.clearTimeout(timer.current);
            openedByHover.current = false;
          }
        }}
      >
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={8}
          collisionPadding={16}
          aria-labelledby={titleId}
          aria-describedby={definitionId}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          // A hover preview must not pull focus away from where it was.
          onOpenAutoFocus={(e) => {
            if (openedByHover.current) e.preventDefault();
          }}
          // Focus lands on the card itself (Radix skips links when choosing
          // where to put focus); a border change marks it instead of the
          // heavy ring meant for controls.
          className="z-50 w-[min(20rem,calc(100vw-2rem))] rounded-card border border-ink/20 bg-paper p-4 text-sm outline-none focus-visible:border-network"
        >
          <p id={titleId} className="font-medium text-ink">
            {entry.term}
            {entry.aka && (
              <span className="font-normal text-ink-muted"> ({entry.aka})</span>
            )}
          </p>
          <p id={definitionId} className="mt-1 text-ink-muted">
            {entry.definition}
          </p>
          <a
            href={`#glossary-${id}`}
            onClick={() => setOpen(false)}
            className="mt-3 inline-block text-ink underline underline-offset-4 hover:text-accent-ink"
          >
            More in the glossary
          </a>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
