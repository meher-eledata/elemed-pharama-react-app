import { niceIntegerAxis } from '../chartAxis';

describe('niceIntegerAxis', () => {
  it.each([0, -5, NaN])('gives 0..4 for empty or zero data (max %p)', (max) => {
    expect(niceIntegerAxis(max)).toEqual({ max: 4, ticks: [0, 1, 2, 3, 4] });
  });

  it('never gives fractional ticks for small counts', () => {
    expect(niceIntegerAxis(1).ticks).toEqual([0, 1, 2, 3, 4]);
    expect(niceIntegerAxis(3).ticks).toEqual([0, 1, 2, 3, 4]);
    expect(niceIntegerAxis(5).ticks).toEqual([0, 2, 4, 6, 8]);
    expect(niceIntegerAxis(7).ticks).toEqual([0, 2, 4, 6, 8]);
    expect(niceIntegerAxis(9).ticks).toEqual([0, 3, 6, 9, 12]);
  });

  it('matches the mockup axes', () => {
    expect(niceIntegerAxis(38)).toEqual({ max: 40, ticks: [0, 10, 20, 30, 40] });
    expect(niceIntegerAxis(41)).toEqual({ max: 60, ticks: [0, 15, 30, 45, 60] });
    expect(niceIntegerAxis(17200)).toEqual({ max: 20000, ticks: [0, 5000, 10000, 15000, 20000] });
  });

  it('keeps an exact fit and covers the max', () => {
    expect(niceIntegerAxis(3000)).toEqual({ max: 3000, ticks: [0, 750, 1500, 2250, 3000] });
    expect(niceIntegerAxis(40).max).toBe(40);
    for (const max of [2, 11, 99, 101, 999, 1001, 123456.78]) {
      const axis = niceIntegerAxis(max);
      expect(axis.max).toBeGreaterThanOrEqual(max);
      expect(axis.ticks.every(Number.isInteger)).toBe(true);
    }
  });

  it('honours a custom tick count', () => {
    expect(niceIntegerAxis(10, 3)).toEqual({ max: 10, ticks: [0, 5, 10] });
  });

  it.each([1, 0, -3])('uses at least two ticks (tick count %p)', (ticks) => {
    expect(niceIntegerAxis(10, ticks)).toEqual({ max: 10, ticks: [0, 10] });
    expect(niceIntegerAxis(0, ticks)).toEqual({ max: 1, ticks: [0, 1] });
  });
});
