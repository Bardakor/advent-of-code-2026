"use client";

import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";

/**
 * How many monospace characters fit across the element, tracked as it resizes.
 * The element must not grow with its content (give grid and flex items min-width: 0),
 * or measuring and drawing feed each other.
 */
export function useCols(ref: RefObject<HTMLElement | null>, fallback = 72): number {
  const [cols, setCols] = useState(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const probe = document.createElement("span");
    probe.className = "ascii";
    // Fixed, so the long probe never widens the page.
    probe.style.cssText = "position:fixed;visibility:hidden;font-size:inherit";
    probe.textContent = "M".repeat(100);
    el.appendChild(probe);
    const measure = () => {
      const charWidth = probe.getBoundingClientRect().width / 100;
      if (charWidth > 0) setCols(Math.min(200, Math.max(20, Math.floor(el.clientWidth / charWidth))));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    document.fonts.ready.then(measure);
    return () => {
      observer.disconnect();
      probe.remove();
    };
  }, [ref]);

  return cols;
}

/** True when the reader asked for less motion. False while prerendering. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, () => motionQuery().matches, () => false);
}

const motionQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribeMotion(onChange: () => void) {
  const query = motionQuery();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
