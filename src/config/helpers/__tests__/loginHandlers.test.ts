import {
  formatLockedUntil,
  getHomeRoute,
  getLoginFailure,
  isValidEmail,
  isValidMobile,
  maskEmail,
  maskMobile,
} from '../loginHandlers';
import { LOGIN_LABELS } from '../../label/loginLabels';

describe('getHomeRoute', () => {
  it.each([
    [{ role: 0 }, '/admin'],
    [{ role: '0' }, '/admin'],
    [{ role: 'Admin' }, '/admin'],
    [{ role: 1 }, '/dashboard'],
    [{ role: '1' }, '/dashboard'],
    [{}, '/dashboard'],
    [null, '/dashboard'],
  ])('%j -> %s', (user, route) => {
    expect(getHomeRoute(user)).toBe(route);
  });
});

describe('getLoginFailure', () => {
  const bad = (data: unknown, status: unknown = 400) => ({ status, data });

  it('maps 400 "Invalid credentials" to the plain-language message', () => {
    expect(getLoginFailure(bad({ error: 'Invalid credentials' }))).toEqual({
      kind: 'message',
      message: 'User ID or password is not right. Please check and try again.',
    });
  });

  it('maps 400 "Account is deactivated" to the switched-off message', () => {
    expect(getLoginFailure(bad({ error: 'Account is deactivated' }))).toEqual({
      kind: 'message',
      message: 'This account is switched off. Ask your clinic admin to turn it back on.',
    });
  });

  it('maps 400 "Username and password are required" to field-level errors', () => {
    expect(getLoginFailure(bad({ error: 'Username and password are required' }))).toEqual({ kind: 'required' });
  });

  it.each([
    ['network failure', { status: 'FETCH_ERROR', error: 'TypeError: Failed to fetch' }],
    ['500', bad({ error: 'Server error' }, 500)],
    ['unknown 400 text', bad({ error: 'Something new' })],
    ['400 without a body', bad(null)],
    ['401', bad({ error: 'Invalid credentials' }, 401)],
    ['undefined', undefined],
  ])('falls back to the generic message for %s', (_name, err) => {
    expect(getLoginFailure(err)).toEqual({ kind: 'message', message: LOGIN_LABELS.ERROR_DEFAULT });
  });

  describe('dormant lockout fields (not sent by the backend yet)', () => {
    it('appends the tries-left sentence when tries_left is a number', () => {
      expect(getLoginFailure(bad({ error: 'Invalid credentials', tries_left: 4 }))).toEqual({
        kind: 'message',
        message:
          'User ID or password is not right. Please check and try again. 4 tries left, then the account locks for 15 minutes.',
      });
      expect(getLoginFailure(bad({ error: 'Invalid credentials', tries_left: 1 }))).toMatchObject({
        message: expect.stringMatching(/ 1 try left, then/),
      });
    });

    it('ignores a non-numeric tries_left', () => {
      expect(getLoginFailure(bad({ error: 'Invalid credentials', tries_left: '4' }))).toEqual({
        kind: 'message',
        message: LOGIN_LABELS.ERROR_INVALID_CREDENTIALS,
      });
    });

    it('treats 423 as locked, with or without locked_until', () => {
      expect(getLoginFailure(bad({ locked_until: '2026-12-16T09:20:00' }, 423))).toEqual({
        kind: 'locked',
        lockedUntil: '2026-12-16T09:20:00',
      });
      expect(getLoginFailure(bad({}, 423))).toEqual({ kind: 'locked', lockedUntil: undefined });
    });

    it('treats code ACCOUNT_LOCKED as locked on any status', () => {
      expect(getLoginFailure(bad({ code: 'ACCOUNT_LOCKED' }, 403))).toEqual({ kind: 'locked', lockedUntil: undefined });
    });
  });
});

describe('formatLockedUntil', () => {
  it('formats a local time as "h:mm am"', () => {
    expect(formatLockedUntil('2026-12-16T09:20:00')).toBe('9:20 am');
    expect(formatLockedUntil('2026-12-16T21:05:00')).toBe('9:05 pm');
  });

  it('returns undefined for missing or invalid values', () => {
    expect(formatLockedUntil(undefined)).toBeUndefined();
    expect(formatLockedUntil('not a date')).toBeUndefined();
  });
});

describe('contact helpers', () => {
  it('masks a typed mobile number as +91 98xxx xx210', () => {
    expect(maskMobile('98480 21210')).toBe('+91 98xxx xx210');
    expect(maskMobile('+91 98480-21210')).toBe('+91 98xxx xx210');
  });

  it('masks an email as la****@example.com', () => {
    expect(maskEmail(' lakshmi.p@example.com ')).toBe('la****@example.com');
  });

  it('accepts 10-digit Indian mobiles with optional +91 and spaces', () => {
    expect(isValidMobile('98480 21045')).toBe(true);
    expect(isValidMobile('+91 98480 21045')).toBe(true);
    expect(isValidMobile('98480')).toBe(false);
    expect(isValidMobile('abc')).toBe(false);
  });

  it('accepts a simple email shape', () => {
    expect(isValidEmail('a@b.co')).toBe(true);
    expect(isValidEmail('a@b')).toBe(false);
  });
});
