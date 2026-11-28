/**
 * Shared mutable state between the DOM scroll timeline (GSAP) and the
 * three.js render loop. Mutated, never re-rendered: zero React churn per frame.
 */
export const story = {
  /** 0..1 progress through the hero story track */
  progress: 0,
  /** 0..1 how far the menu curtain has risen over the canvas */
  exit: 0,
  /** pointer in NDC, -1..1 */
  px: 0,
  py: 0,
  /** canvas is on screen at all */
  active: true,
  reduced: false,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** remap v from [a,b] to [0,1], clamped and eased */
export const seg = (v: number, a: number, b: number) => smooth(clamp01((v - a) / (b - a)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
