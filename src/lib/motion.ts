/** Shared motion tokens, mirrored from the CSS @theme easings. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

const STEPS = [0, 0.03, 0.055, 0.075, 0.09, 0.1];

/** Non-uniform stagger delay (seconds): quick at first, tapering, capped so long lists don't drag. */
export function stagger(i: number, cap = STEPS.length) {
  return STEPS[Math.min(i, cap - 1, STEPS.length - 1)];
}
