export const CREATE_PASSWORD_LABELS = {
  // Create-password / accept-invite flow (also the fallback).
  TITLE: 'Set your password',
  DESCRIPTION: 'Choose a password to finish setting up your account.',
  // Reset-password flow (link from the forgot-password email).
  RESET_TITLE: 'Choose a new password',
  RESET_DESCRIPTION: "Enter a new password for your account. You'll use it the next time you log in.",
  NEW_PASSWORD_LABEL: 'New password',
  CONFIRM_PASSWORD_LABEL: 'Confirm password',
  SHOW_PASSWORD: 'Show password',
  HIDE_PASSWORD: 'Hide password',
  // Mirrors CREATE_PASSWORD_CONSTANTS.PASSWORD_REGEX.
  PASSWORD_HINT: 'Use at least 8 characters, including a capital letter and a number or symbol.',
  BUTTON_TEXT: 'Save password',
  RESET_BUTTON_TEXT: 'Save new password',
  LOADING_TEXT: 'Saving…',
  PASSWORDS_MATCH: 'Passwords match',
  PASSWORDS_MISMATCH: "Passwords don't match yet",
  ERROR_REQUIRED: 'Enter a password.',
  ERROR_INVALID:
    'Your password needs at least 8 characters, including a capital letter and a number or symbol.',
  ERROR_MISMATCH: "The passwords don't match. Please enter the same password in both fields.",
  ERROR_LINK_INVALID: "This link has expired or isn't valid. Please ask for a new one.",
  ERROR_RESET_FAILED: "We couldn't reset your password. Please try again.",
  ERROR_CREATE_FAILED: "We couldn't save your password. Please try again.",
  ERROR_DEFAULT: 'Something went wrong. Please try again.',
  SUCCESS_RESET: 'Your password has been reset. Taking you to log in…',
  SUCCESS_CREATE: 'Your password is set. Taking you to log in…',
  BACK_TO_LOGIN: 'Back to log in',
};
