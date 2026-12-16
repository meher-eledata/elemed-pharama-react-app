export const LOGIN_CONSTANTS = {
  // Locked-out response (A5); dormant until the backend adds lockout.
  LOCKED_STATUS: 423,
  LOCKED_CODE: 'ACCOUNT_LOCKED',
  // Exact backend messages for POST /api/login 400s.
  INVALID_CREDENTIALS_ERROR: 'Invalid credentials',
  DEACTIVATED_ERROR: 'Account is deactivated',
  REQUIRED_ERROR: 'Username and password are required',
  OTP_LENGTH: 6,
  RESEND_SECONDS: 30,
};
