export const SCROLL_EVENT = "hm-scroll-to";

export interface ScrollRequestDetail {
  id: string;
  immediate?: boolean;
}

/**
 * Clears any `#fragment` from the current URL without triggering navigation or history entries.
 */
export function clearUrlHash(): void {
  if (typeof window === "undefined" || !window.location.hash) return;
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`
  );
}

/**
 * Resolves the vertical scroll target for `"top"` or a section ID, accounting for the sticky header.
 */
export function getSectionScrollTarget(sectionId: string): number | null {
  if (typeof window === "undefined") return null;
  if (sectionId === "top") return 0;

  const sectionEl = document.getElementById(sectionId);
  if (!sectionEl) return null;

  const stickyOffset = window.innerWidth >= 640 ? 64 : 56;
  const absTop = sectionEl.getBoundingClientRect().top + window.scrollY;
  return Math.max(0, Math.round(absTop - stickyOffset));
}

/**
 * Smoothly scrolls to `"top"` or a section ID without appending a `#` hash to the browser URL.
 */
export function scrollToSection(id: string, immediate = false): void {
  if (typeof window === "undefined") return;
  clearUrlHash();

  const event = new CustomEvent<ScrollRequestDetail>(SCROLL_EVENT, {
    cancelable: true,
    detail: { id, immediate },
  });
  const unhandled = window.dispatchEvent(event);
  if (!unhandled) return;

  const targetY = getSectionScrollTarget(id);
  if (targetY === null) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: targetY,
    behavior: immediate || prefersReduced ? "auto" : "smooth",
  });
}
