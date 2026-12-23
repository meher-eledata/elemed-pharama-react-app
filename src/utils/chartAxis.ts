// Step multipliers for a y-axis that reads well (0, 15, 30, 45, 60 or
// 0, 5k, 10k, 15k, 20k). Non-integer steps are skipped, so counts never get
// fractional ticks.
const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 10];

/**
 * Integer y-axis from 0 that covers `maxValue` in `ticks` evenly spaced ticks.
 * Empty, zero or invalid data gives 0..ticks-1 (0, 1, 2, 3, 4).
 */
export const niceIntegerAxis = (maxValue: number, ticks = 5): { max: number; ticks: number[] } => {
  const raw = maxValue > 0 ? maxValue / (ticks - 1) : 0;
  let step = 1;
  if (raw > 1) {
    const magnitude = 10 ** Math.floor(Math.log10(raw));
    step = NICE_STEPS.map((s) => s * magnitude).find((s) => s >= raw && Number.isInteger(s)) ?? 10 * magnitude;
  }
  return { max: step * (ticks - 1), ticks: Array.from({ length: ticks }, (_, i) => i * step) };
};
