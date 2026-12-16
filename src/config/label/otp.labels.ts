// Copy for the preview-only OTP / SMS screens (B1, B2, C1 mobile, C2 phone, D6).
// No SMS/email provider exists yet, so nothing here may claim a code or link was sent.
export const OTP_LABELS = {
  PREVIEW_CODES: 'Preview: codes are not sent yet.',
  PREVIEW_LINKS: 'Preview: reset links are not sent by SMS yet.',
  SEND_TO: 'Send to',
  VIA_MOBILE: 'Mobile number',
  VIA_EMAIL: 'Email',
  MOBILE_PLACEHOLDER: '10-digit mobile',
  EMAIL_PLACEHOLDER: 'name@example.com',
  MOBILE_INVALID: 'Enter a 10-digit mobile number.',
  EMAIL_INVALID: 'Enter an email address like name@example.com.',
  // B1 / B2
  LOGIN_TITLE: 'Log in with OTP',
  LOGIN_LEAD: 'No password needed. Choose where we send your code.',
  SEND_CODE: 'Send code',
  PASSWORD_INSTEAD: 'Log in with password instead',
  CODE_TITLE: 'Enter the code',
  codeFor: (target: string) => `Enter the 6-digit code for ${target}.`,
  CODE_GROUP: 'One-time code',
  digit: (n: number) => `Digit ${n}`,
  CODE_INCOMPLETE: 'Enter all 6 digits.',
  VERIFY_LOGIN: 'Verify and log in',
  VERIFY_CONTINUE: 'Verify and continue',
  NOT_AVAILABLE: 'Code login isn’t available yet. Please log in with your password.',
  CHANGE_NUMBER: 'Change number',
  CHANGE_EMAIL: 'Change email',
  RESEND_CODE: 'Resend code',
  RESEND_LINK: 'Resend link',
  resendIn: (label: string, time: string) => `${label} in ${time}`,
  // C2 (SMS reset link)
  PHONE_TITLE: 'Check your phone',
  phoneLead: (target: string) => `Reset links by SMS to ${target} are coming soon. Use the Email tab for now.`,
  // D6 (invite)
  YOUR_MOBILE: 'your mobile number',
};
