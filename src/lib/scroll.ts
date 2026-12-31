import type Lenis from "lenis";

/** Set by SmoothScroll.tsx while soft scrolling is on */
export const smooth: { lenis: Lenis | null } = { lenis: null };

/**
 * Goes to a position at once. Stop ends a wheel movement that is still running, which would
 * otherwise pull the page back. Start makes Lenis read the new position.
 */
export const jumpTo = (y: number) => {
  smooth.lenis?.stop();
  window.scrollTo({ top: y, behavior: "instant" });
  smooth.lenis?.start();
};
