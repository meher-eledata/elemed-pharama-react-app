import { CREATE_PASSWORD_CONSTANTS as C } from '../constants/createPassword.constants';

export type PasswordRule = 'length' | 'number' | 'letter' | 'common';

/** Live checklist state for a new password, in display order. */
export const getPasswordChecks = (password: string): Record<PasswordRule, boolean> => ({
  length: password.length >= C.MIN_LENGTH,
  number: /\d/.test(password),
  letter: /[A-Za-z]/.test(password),
  common: password.length > 0 && !C.COMMON_PASSWORDS.includes(password.toLowerCase()),
});

export const isPasswordValid = (password: string): boolean =>
  Object.values(getPasswordChecks(password)).every(Boolean);

const errorOf = (err: unknown) => (err ?? {}) as { status?: unknown; data?: { error?: unknown } | null };

/** POST /api/create-new-password said the invite/reset link is used, unknown or expired. */
export const isInvalidTokenError = (err: unknown): boolean => {
  const { status, data } = errorOf(err);
  return status === 400 && data?.error === C.INVALID_TOKEN_ERROR;
};

/** Inline message for any other failed save: the backend's 400 text, otherwise the screen's fallback. */
export const getSaveError = (err: unknown, fallback: string): string => {
  const { status, data } = errorOf(err);
  return status === 400 && typeof data?.error === 'string' && data.error ? data.error : fallback;
};
