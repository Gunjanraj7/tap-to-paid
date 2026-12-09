import type { ComponentProps } from "react";

// Design-system button styles. Borders use ink-muted (6.4:1 on paper), so a
// control's edge is visible enough to find (WCAG 1.4.11 needs 3:1). Every
// control is at least 44px tall: comfortable to tap at 360px. Focus uses the
// global :focus-visible ring.

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-pill font-medium disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyles = {
  primary: `${base} bg-ink px-5 text-paper hover:bg-network`,
  secondary: `${base} border border-ink-muted bg-paper px-4 text-ink hover:bg-paper-deep`,
  /** On an ink panel: orange fill, ink text (5.9:1). */
  inverse: `${base} bg-accent px-5 text-ink hover:bg-paper`,
  /** On an ink panel: paper outline and text. */
  inverseSecondary: `${base} border border-paper px-4 text-paper hover:bg-paper hover:text-ink`,
  /** Toggle/segmented items; Radix sets data-state="on" when selected. */
  toggle: `${base} border border-ink-muted bg-paper px-4 font-mono text-xs text-ink hover:bg-paper-deep data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper`,
} as const;

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof buttonStyles;
};

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonStyles[variant]} ${className}`}
      {...props}
    />
  );
}
