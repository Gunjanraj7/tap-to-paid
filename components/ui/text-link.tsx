import Link from "next/link";
import type { ComponentProps } from "react";

type TextLinkProps = ComponentProps<typeof Link>;

// One link style everywhere. The underline (not just colour) is what marks it
// as a link, so "colour is never the only signal" holds by default. No colour
// transition: only transform/opacity are animated in this project.
export function TextLink({ className = "", ...props }: TextLinkProps) {
  return (
    <Link
      className={`underline decoration-ink-muted decoration-1 underline-offset-4 hover:text-accent-ink hover:decoration-accent-ink ${className}`}
      {...props}
    />
  );
}
