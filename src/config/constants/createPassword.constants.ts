export const CREATE_PASSWORD_CONSTANTS = {
  MIN_LENGTH: 8,
  // Exact backend message for a used, unknown or missing invite/reset token
  // (POST /api/create-new-password -> 400).
  INVALID_TOKEN_ERROR: 'Invalid or expired token.',
  // Small frontend deny-list, compared case-insensitively against the whole password.
  COMMON_PASSWORDS: [
    'password1',
    'password12',
    'password123',
    'passw0rd',
    'abc12345',
    'abcd1234',
    'qwerty12',
    'qwerty123',
    'welcome1',
    'welcome123',
    'admin123',
    'letmein1',
    'iloveyou1',
    'pharmacy1',
    'pharmacy123',
    'clinic123',
    'elemed123',
  ],
};
