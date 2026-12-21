import type { MouseEvent } from "react";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Click handler for links like "/#shop" or "#keychains". If the target is on
 * the current page it scrolls there smoothly; otherwise the router navigates
 * as normal and jumps to the section on arrival.
 */
export function smoothHashClick(event: MouseEvent, to: string, pathname: string) {
  const hashAt = to.indexOf("#");
  if (hashAt === -1) return;
  const path = to.slice(0, hashAt) || pathname;
  if (path !== pathname) return;

  const target = document.getElementById(decodeURIComponent(to.slice(hashAt + 1)));
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}
