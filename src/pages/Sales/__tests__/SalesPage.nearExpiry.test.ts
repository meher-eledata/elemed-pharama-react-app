import { daysUntilExpiry, expiryCalendarDay, expiryStatus } from '../SalesPage.utils';

// Expiry is stored at UTC midnight of the entered day; the calendar day comes
// from the date part, so these hold in every timezone.
const today = new Date(2026, 11, 22, 15, 30); // 22 Dec 2026, mid-afternoon local
const at = (day: string) => `${day}T00:00:00.000Z`;

describe('expiry status of cart lines (90-day near expiry, as the dashboard)', () => {
  it('counts calendar days from today', () => {
    expect(daysUntilExpiry(at('2026-12-22'), today)).toBe(0);
    expect(daysUntilExpiry(at('2027-03-22'), today)).toBe(90);
  });

  it('marks exactly 90 days and 1 day inside as near, not 1 day outside', () => {
    expect(expiryStatus(at('2027-03-22'), today)).toBe('near'); // exactly 90 days
    expect(expiryStatus(at('2027-03-21'), today)).toBe('near'); // 89 days
    expect(expiryStatus(at('2027-03-23'), today)).toBeNull(); // 91 days
  });

  it('marks today as near and yesterday onwards as expired', () => {
    expect(expiryStatus(at('2026-12-22'), today)).toBe('near');
    expect(expiryStatus(at('2026-12-21'), today)).toBe('expired');
    expect(expiryStatus('2025-01-01', today)).toBe('expired');
  });

  it('reads the date part as a local calendar day (no UTC shift)', () => {
    const day = expiryCalendarDay('2027-02-28T00:00:00.000Z');
    expect([day?.getFullYear(), day?.getMonth(), day?.getDate()]).toEqual([2027, 1, 28]);
  });

  it('ignores missing or unparseable expiries', () => {
    expect(expiryStatus(undefined, today)).toBeNull();
    expect(expiryStatus('', today)).toBeNull();
    expect(expiryStatus('2 Jun, 2025', today)).toBeNull();
  });
});
