import dayjs from 'dayjs';
import type { User } from '../../redux/slices/authSlice';
import { LOGIN_LABELS } from '../label/loginLabels';
import { LOGIN_CONSTANTS } from '../constants/loginConstants';

/** Where a freshly logged-in user lands: role 0 / 'admin' -> /admin, everyone else -> /dashboard. */
export const getHomeRoute = (user?: Pick<User, 'role'> | null): string => {
  const role = user?.role;
  return role === 0 || role === '0' || String(role).toLowerCase() === 'admin' ? '/admin' : '/dashboard';
};

export type LoginFailure =
  | { kind: 'locked'; lockedUntil?: string }
  | { kind: 'required' }
  | { kind: 'message'; message: string };

interface LoginErrorBody {
  error?: unknown;
  code?: unknown;
  tries_left?: unknown;
  locked_until?: unknown;
}

/**
 * The one place a failed POST /api/login becomes UI state. Today every failure is
 * a 400 { error }; the lockout (423 / ACCOUNT_LOCKED, locked_until) and tries_left
 * fields are read forward-compatibly and stay dormant until the backend sends them.
 */
export const getLoginFailure = (err: unknown): LoginFailure => {
  const { status, data } = (err ?? {}) as { status?: unknown; data?: LoginErrorBody | null };
  const body = data ?? {};

  if (status === LOGIN_CONSTANTS.LOCKED_STATUS || body.code === LOGIN_CONSTANTS.LOCKED_CODE) {
    return {
      kind: 'locked',
      lockedUntil: typeof body.locked_until === 'string' ? body.locked_until : undefined,
    };
  }
  if (status === 400) {
    if (body.error === LOGIN_CONSTANTS.REQUIRED_ERROR) return { kind: 'required' };
    if (body.error === LOGIN_CONSTANTS.DEACTIVATED_ERROR) {
      return { kind: 'message', message: LOGIN_LABELS.ERROR_DEACTIVATED };
    }
    if (body.error === LOGIN_CONSTANTS.INVALID_CREDENTIALS_ERROR) {
      const tries = typeof body.tries_left === 'number' ? LOGIN_LABELS.triesLeft(body.tries_left) : '';
      return { kind: 'message', message: LOGIN_LABELS.ERROR_INVALID_CREDENTIALS + tries };
    }
  }
  return { kind: 'message', message: LOGIN_LABELS.ERROR_DEFAULT };
};

/** "9:20 am" in local time, or undefined when the value is missing or not a date. */
export const formatLockedUntil = (lockedUntil?: string): string | undefined => {
  const at = lockedUntil ? dayjs(lockedUntil) : null;
  return at?.isValid() ? at.format('h:mm a') : undefined;
};

/** "+91 98xxx xx210" from whatever the user typed (last 10 digits are the number). */
export const maskMobile = (typed: string): string => {
  const digits = typed.replace(/\D/g, '').slice(-10);
  return `+91 ${digits.slice(0, 2)}xxx xx${digits.slice(-3)}`;
};

/** "la****@example.com" */
export const maskEmail = (email: string): string => {
  const [name, domain] = email.trim().split('@');
  return `${name.slice(0, 2)}****@${domain}`;
};

export const isValidMobile = (typed: string): boolean => /^(?:\+?91)?\d{10}$/.test(typed.replace(/[\s-]/g, ''));

export const isValidEmail = (typed: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typed.trim());
