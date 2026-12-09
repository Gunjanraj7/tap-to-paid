import { ArrowRight, ArrowUp } from "lucide-react";
import Link from "next/link";
import { ShareActions } from "@/components/interactive/share-actions";
import { buttonStyles } from "@/components/ui/button";
import { ending } from "@/lib/story";
import { EndingMark } from "./ending-mark";
import { RichText } from "./rich-text";

/*
 * The story's last beat, after the quiz: an inverse (ink) panel, so it reads
 * as an ending rather than one more chapter. It offers the three things a
 * reader might do next: share it, go again, or see how it was made.
 * The focus ring switches to orange here, because network blue is too dark
 * to see on ink.
 */
export function StoryEnding() {
  return (
    <section
      aria-labelledby="ending-title"
      className="-mx-gutter my-16 bg-ink px-gutter py-16 text-paper [--focus-ring:var(--color-accent)] sm:mx-0 sm:rounded-card lg:my-24 lg:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:items-center">
        <div>
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            {ending.eyebrow}
          </p>
          <h2
            id="ending-title"
            className="mt-4 max-w-[16ch] text-display-lg font-semibold"
          >
            {ending.title}
          </h2>
          <div className="mt-8 grid max-w-measure gap-5 text-lg">
            {ending.body.map((paragraph, i) => (
              <p key={i}>
                <RichText paragraph={paragraph} />
              </p>
            ))}
          </div>

          <div className="mt-10">
            <ShareActions buttonClassName={buttonStyles.inverse}>
              {/* A plain in-page link: no scripted scrolling, and focus
                  moves to the top of the story with it. */}
              <a href="#main" className={buttonStyles.inverseSecondary}>
                <ArrowUp aria-hidden="true" className="size-4" />
                Back to the start
              </a>
            </ShareActions>
          </div>

          <p className="mt-3">
            <Link
              href="/making-of"
              className="inline-flex min-h-11 items-center gap-2 underline decoration-accent decoration-1 underline-offset-4 hover:text-accent"
            >
              How this explainer was made
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </p>
        </div>

        <EndingMark className="mx-auto w-full max-w-72 lg:max-w-none" />
      </div>
    </section>
  );
}
