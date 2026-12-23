import { daysUntilExpiry, expiryCalendarDay, isNearExpiry } from '../SalesPage.utils';

// Expiry is stored at UTC midnight of the entered day; the calendar day comes
// from the date part, so these hold in every timezone.
const today = new Date(2026, 11, 22, 15, 30); // 22 Dec 2026, mid-afternoon local
const at = (day: string) => `${day}T00:00:00.000Z`;

describe('near-expiry rule for cart lines (90 days, as the dashboard)', () => {
  it('counts calendar days from today', () => {
    expect(daysUntilExpiry(at('2026-12-22'), today)).toBe(0);
    expect(daysUntilExpiry(at('2027-03-22'), today)).toBe(90);
  });

  it('marks exactly 90 days and 1 day inside, not 1 day outside', () => {
    expect(isNearExpiry(at('2027-03-22'), today)).toBe(true); // exactly 90 days
    expect(isNearExpiry(at('2027-03-21'), today)).toBe(true); // 89 days
    expect(isNearExpiry(at('2027-03-23'), today)).toBe(false); // 91 days
  });

  it('marks today and already-expired batches', () => {
    expect(isNearExpiry(at('2026-12-22'), today)).toBe(true);
    expect(isNearExpiry(at('2026-12-21'), today)).toBe(true);
    expect(isNearExpiry('2025-01-01', today)).toBe(true);
  });

  it('reads the date part as a local calendar day (no UTC shift)', () => {
    const day = expiryCalendarDay('2027-02-28T00:00:00.000Z');
    expect([day?.getFullYear(), day?.getMonth(), day?.getDate()]).toEqual([2027, 1, 28]);
  });

  it('ignores missing or unparseable expiries', () => {
    expect(isNearExpiry(undefined, today)).toBe(false);
    expect(isNearExpiry('', today)).toBe(false);
    expect(isNearExpiry('2 Jun, 2025', today)).toBe(false);
  });
});
