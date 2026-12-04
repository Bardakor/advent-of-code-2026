/** Timing helpers for ASCII scenes. Progress runs from 0 to 1. */

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Quick start, long gentle stop: for things arriving. */
export const easeOut = (t: number) => 1 - (1 - t) ** 4;

/** Gentle start and stop: for things travelling from one place to another. */
export const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

export const linear = (t: number) => t;

/** Progress through the window [from, to] of a beat, eased: 0 before it, 1 after it. */
export function during(p: number, from: number, to: number, ease: (t: number) => number = easeInOut): number {
  return ease(clamp((p - from) / (to - from)));
}
