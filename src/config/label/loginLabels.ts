import { IDLE_LOGOUT_MINUTES } from '../constants/authFeatures';

export const LOGIN_LABELS = {
  TITLE: 'Log in to begin today’s care.',
  USERNAME_LABEL: 'User ID',
  USERNAME_PLACEHOLDER: 'Your user ID',
  PASSWORD_LABEL: 'Password',
  PASSWORD_PLACEHOLDER: 'Your password',
  USERNAME_REQUIRED: 'Enter your user ID.',
  PASSWORD_REQUIRED: 'Enter your password.',
  LOGIN_BUTTON: 'Log in',
  LOGIN_BUTTON_LOADING: 'Logging in…',
  FORGOT_PASSWORD: 'Forgot password?',
  OTP_INSTEAD: 'Log in with OTP instead',
  IDLE_NOTICE: `You were logged out after ${IDLE_LOGOUT_MINUTES} minutes of no use. Please log in again.`,
  ERROR_INVALID_CREDENTIALS: 'User ID or password is not right. Please check and try again.',
  ERROR_DEACTIVATED: 'This account is switched off. Ask your clinic admin to turn it back on.',
  ERROR_DEFAULT: 'We couldn’t log you in. Please try again.',
  triesLeft: (n: number) => ` ${n} ${n === 1 ? 'try' : 'tries'} left, then the account locks for 15 minutes.`,
  // A5 — shown only when the backend starts returning a lockout (423 / ACCOUNT_LOCKED).
  LOCKED_TITLE: 'Account locked for 15 minutes',
  LOCKED_LEAD: 'There were 5 wrong tries. This keeps patient records safe.',
  lockedUntil: (time: string) => ` You can try again at ${time}.`,
  LOCKED_RESET: 'Reset my password',
  LOCKED_HELP: 'Need it now? Your clinic admin can unlock your account from Staff and access.',
  BACK_TO_LOGIN: 'Back to log in',
};
