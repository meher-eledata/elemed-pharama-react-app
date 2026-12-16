import React from 'react';
import { Typography } from '@mui/material';
import { brandSpacing } from '../../theme/brandTokens';

interface AuthHeadingProps {
  title: string;
  lead: string;
}

/** Page heading + lead line shared by the auth screens (sits under the wordmark). */
const AuthHeading: React.FC<AuthHeadingProps> = ({ title, lead }) => (
  <>
    <Typography variant="h1" sx={{ mt: brandSpacing.space7, textWrap: 'balance' }}>
      {title}
    </Typography>
    <Typography sx={{ mt: brandSpacing.space2, color: 'text.secondary', textWrap: 'pretty' }}>{lead}</Typography>
  </>
);

export default AuthHeading;
