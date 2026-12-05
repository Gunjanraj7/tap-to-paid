import Link from "next/link";
import { ReduceMotionSwitch } from "@/components/motion/reduce-motion-switch";
import { site } from "@/lib/site";
import { TextLink } from "./text-link";

// Shared header: a skip link, the name (home), the case study, and the
// reduce-motion switch. Not sticky: on phones the top of the screen belongs
// to the story's diagram.
export function SiteHeader() {
  return (
    <header className="px-gutter">
      {/* Parked above the viewport until focused; it jumps in without a
          transition. Screen readers find it either way. */}
      <a
        href="#main"
        className="absolute top-3 left-3 z-50 -translate-y-[200%] rounded-card bg-ink px-4 py-3 text-sm text-paper focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="mx-auto flex max-w-page items-center justify-between gap-4 border-b border-rule py-2">
        {/* The name is a home link by convention; no underline needed. */}
        <Link
          href="/"
          className="font-display text-lg font-semibold hover:text-accent-ink"
        >
          {site.name}
        </Link>
        <div className="flex items-center gap-6">
          <TextLink href="/making-of" className="hidden text-sm sm:inline">
            Making of
          </TextLink>
          <ReduceMotionSwitch />
        </div>
      </div>
    </header>
  );
}
