import { IDLE_LOGOUT_MINUTES } from '../constants/authFeatures';

// Shared by every auth screen: layout chrome (banner, footer, art panel) and common controls.
export const AUTH_LABELS = {
  SHOW_PASSWORD: 'Show',
  HIDE_PASSWORD: 'Hide',
  SHOW_PASSWORD_ARIA: 'Show password',
  HIDE_PASSWORD_ARIA: 'Hide password',
  WORDMARK_ALT: 'elemed',
  TAGLINE: 'One system for your whole clinic.',
  FOOTER_PRIVACY: 'Your data is private to your clinic.',
  FOOTER_IDLE: `On a shared computer we log you out after ${IDLE_LOGOUT_MINUTES} minutes of no use.`,
  // Legal line under the primary button: lead + Terms link + AND + Privacy link + END.
  legalLead: (action: string) => `By clicking ‘${action}’, you acknowledge the `,
  LEGAL_TERMS: 'Terms of Service',
  LEGAL_AND: ' and ',
  LEGAL_PRIVACY: 'Privacy Policy',
  LEGAL_END: '.',
  // Screen-reader-only suffix on links that open a new tab.
  NEW_TAB: ' (opens in new tab)',
  // Placeholder legal pages, until the real ones are published.
  LEGAL_PREPARING: 'This page is being prepared.',
  ART_TITLE_LINE_1: 'Less running the clinic.',
  ART_TITLE_LINE_2: 'More time for care.',
  ART_LEAD:
    'The clinic companion that remembers everything, so your team can focus on patients, not paperwork.',
  FEATURES: [
    { title: 'One record. Every desk.', text: 'Front desk to billing, one patient, one story.' },
    { title: 'Learn it in a day.', text: 'Big buttons. Plain words. No training manuals.' },
    { title: 'Nothing slips through.', text: 'Follow-ups, packages and dues, always on time.' },
  ],
} as const;
