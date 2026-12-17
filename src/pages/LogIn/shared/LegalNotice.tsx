import React from 'react';
import { Box, Link } from '@mui/material';
import { brandColors } from '../../../theme/brandTokens';
import { AUTH_LABELS as A } from '../../../config/label/auth.labels';
import { PRIVACY_URL, TERMS_URL } from '../../../config/constants/legalLinks';
import { visuallyHidden } from './PasswordChecklist';

// Inline, muted links. The color="inherit" prop (not just sx) makes MUI draw the underline in
// currentColor instead of a faint primary tint; sx undoes the theme's standalone-link sizing.
// Focus keeps the theme's outline, pulled in to 1px so the ring doesn't run into the next words.
// position: relative anchors the hidden new-tab note; without it the note lands off-page and scrolls it.
const linkSx = {
  position: 'relative',
  display: 'inline',
  minHeight: 0,
  fontSize: 'inherit',
  fontWeight: 'inherit',
  color: 'inherit',
  '&:hover': { color: brandColors.ink },
  '&:focus-visible': { outlineOffset: '1px' },
} as const;

const LegalLink: React.FC<{ href: string; children: string }> = ({ href, children }) => (
  <Link href={href} target="_blank" rel="noopener noreferrer" underline="always" color="inherit" sx={linkSx}>
    {children}
    <Box component="span" sx={visuallyHidden}>
      {A.NEW_TAB}
    </Box>
  </Link>
);

/** "By clicking '<action>', you acknowledge the Terms of Service and Privacy Policy." under a primary button. */
const LegalNotice: React.FC<{ action: string }> = ({ action }) => (
  <Box component="p" sx={{ m: 0, fontSize: '13px', lineHeight: 1.5, color: 'text.secondary', textAlign: 'center', textWrap: 'balance' }}>
    {A.legalLead(action)}
    <LegalLink href={TERMS_URL}>{A.LEGAL_TERMS}</LegalLink>
    {A.LEGAL_AND}
    <LegalLink href={PRIVACY_URL}>{A.LEGAL_PRIVACY}</LegalLink>
    {A.LEGAL_END}
  </Box>
);

export default LegalNotice;
