import React from 'react';
import { Box, Link } from '@mui/material';
import { brandColors } from '../../../theme/brandTokens';
import { AUTH_LABELS as A } from '../../../config/label/auth.labels';
import { PRIVACY_URL, TERMS_URL } from '../../../config/constants/legalLinks';

// Inline, muted links: undo the theme's standalone-link sizing. Focus keeps the theme's
// outline, pulled in to 1px so the ring doesn't run into the neighbouring words.
const linkProps = {
  target: '_blank',
  rel: 'noopener noreferrer',
  underline: 'always',
  sx: {
    display: 'inline',
    minHeight: 0,
    fontSize: 'inherit',
    fontWeight: 'inherit',
    color: 'inherit',
    '&:hover': { color: brandColors.ink },
    '&:focus-visible': { outlineOffset: '1px' },
  },
} as const;

/** "By clicking '<action>', you acknowledge the Terms of Service and Privacy Policy." under a primary button. */
const LegalNotice: React.FC<{ action: string }> = ({ action }) => (
  <Box component="p" sx={{ m: 0, fontSize: '13px', lineHeight: 1.5, color: 'text.secondary', textAlign: 'center', textWrap: 'balance' }}>
    {A.legalLead(action)}
    <Link href={TERMS_URL} {...linkProps}>
      {A.LEGAL_TERMS}
    </Link>
    {A.LEGAL_AND}
    <Link href={PRIVACY_URL} {...linkProps}>
      {A.LEGAL_PRIVACY}
    </Link>
    .
  </Box>
);

export default LegalNotice;
