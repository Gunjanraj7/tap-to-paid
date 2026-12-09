"use client";

import { Check, Share2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { site } from "@/lib/site";

type Status = "idle" | "copied" | "failed";

/*
 * Share the story. Phones open their own share sheet (Web Share API); where
 * there is none (most desktop browsers), the link is copied instead. Both
 * are triggered only by the click, which is what browsers require.
 *
 * The result is announced in a polite live region and shown as icon + text,
 * below the whole row of actions (`children` sit beside the button), so an
 * empty message never pushes the buttons apart.
 */
export function ShareActions({
  buttonClassName = "",
  children,
}: {
  buttonClassName?: string;
  children?: ReactNode;
}) {
  const [status, setStatus] = useState<Status>("idle");

  async function share() {
    // The site's own address without any #fragment, so a shared link
    // always starts at the beginning of the story.
    const url = `${window.location.origin}/`;
    const data = { title: site.name, text: site.tagline, url };

    if (navigator.share && navigator.canShare?.(data) !== false) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not an error.
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        // Anything else (e.g. share blocked): fall back to copying.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={share}
          onBlur={() => status === "copied" && setStatus("idle")}
          className={buttonClassName}
        >
          <Share2 aria-hidden="true" className="size-4" />
          Share this story
        </button>
        {children}
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 text-sm">
        {status === "copied" && (
          <span className="inline-flex items-center gap-2">
            <Check aria-hidden="true" className="size-4" />
            Link copied
          </span>
        )}
        {status === "failed" && (
          <>
            Couldn’t copy. The link is{" "}
            <span className="font-mono">{window.location.host}</span>
          </>
        )}
      </p>
    </div>
  );
}
