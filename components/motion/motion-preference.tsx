"use client";

import { MotionConfig } from "motion/react";
import { useSyncExternalStore, type ReactNode } from "react";

/*
 * Whether to reduce motion: the OS setting, unless the reader has flipped
 * the in-page switch. The switch's choice is kept in localStorage only
 * while it differs from the OS setting, so a reader who never touches it
 * keeps following the OS, even if they change it later.
 *
 * An external store rather than React state: the header switch and the
 * story's diagram are far apart in the tree, and both must read the same
 * value without a provider wrapping the whole page in client code.
 */

const QUERY = "(prefers-reduced-motion: reduce)";
const KEY = "tap-to-paid:reduce-motion";

const listeners = new Set<() => void>();
// The switch's choice when storage is unavailable (lasts until reload).
let override: boolean | null = null;

function readStored(): boolean | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "on" ? true : value === "off" ? false : null;
  } catch {
    // Storage can be blocked (private modes, strict settings).
    return null;
  }
}

function systemPrefersReduced() {
  return window.matchMedia(QUERY).matches;
}

function getSnapshot(): boolean {
  return override ?? readStored() ?? systemPrefersReduced();
}

// The pages are prerendered, so the server can't know. Nothing animates
// before hydration, so starting from "full motion" never flashes movement.
const getServerSnapshot = () => false;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setReduceMotion(reduce: boolean) {
  try {
    if (reduce === systemPrefersReduced()) {
      window.localStorage.removeItem(KEY);
    } else {
      window.localStorage.setItem(KEY, reduce ? "on" : "off");
    }
  } catch {
    override = reduce;
  }
  listeners.forEach((listener) => listener());
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Applies the preference to every Motion component below it: with reduced
 * motion, transform animations are skipped and opacity fades remain.
 */
export function MotionPreference({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <MotionConfig reducedMotion={reduced ? "always" : "never"}>
      {children}
    </MotionConfig>
  );
}
