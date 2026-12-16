import { getPasswordChecks, getSaveError, isInvalidTokenError, isPasswordValid } from '../passwordHelpers';

describe('getPasswordChecks', () => {
  it('starts with every rule unmet', () => {
    expect(getPasswordChecks('')).toEqual({ length: false, number: false, letter: false, common: false });
  });

  it('checks length, a number, a letter and the common-password list', () => {
    expect(getPasswordChecks('abc')).toEqual({ length: false, number: false, letter: true, common: true });
    expect(getPasswordChecks('12345678')).toEqual({ length: true, number: true, letter: false, common: true });
    expect(getPasswordChecks('Clinic2026')).toEqual({ length: true, number: true, letter: true, common: true });
  });

  it('rejects common passwords case-insensitively', () => {
    expect(getPasswordChecks('Password123').common).toBe(false);
    expect(isPasswordValid('Password123')).toBe(false);
  });

  it('does not require a capital letter or a symbol', () => {
    expect(isPasswordValid('clinic2026')).toBe(true);
  });
});

describe('create-new-password errors', () => {
  it('recognises only the exact invalid-token 400', () => {
    expect(isInvalidTokenError({ status: 400, data: { error: 'Invalid or expired token.' } })).toBe(true);
    expect(isInvalidTokenError({ status: 400, data: { error: 'Password must be at least 8 characters long.' } })).toBe(false);
    expect(isInvalidTokenError({ status: 500, data: { error: 'Invalid or expired token.' } })).toBe(false);
  });

  it('shows the backend 400 text, otherwise the fallback', () => {
    expect(getSaveError({ status: 400, data: { error: 'Password must be at least 8 characters long.' } }, 'x')).toBe(
      'Password must be at least 8 characters long.'
    );
    expect(getSaveError({ status: 500, data: { error: 'Server error' } }, 'fallback')).toBe('fallback');
    expect(getSaveError({ status: 'FETCH_ERROR' }, 'fallback')).toBe('fallback');
  });
});
