import React from 'react';
import { Typography } from '@mui/material';

interface AuthHeadingProps {
  title: string;
  lead: string;
}

/** Page heading + lead line shared by the auth screens (sits under the wordmark). */
const AuthHeading: React.FC<AuthHeadingProps> = ({ title, lead }) => (
  <>
    <Typography variant="h1" sx={{ mt: '36px', textWrap: 'balance' }}>
      {title}
    </Typography>
    <Typography sx={{ mt: '8px', color: 'text.secondary', textWrap: 'pretty' }}>{lead}</Typography>
  </>
);

export default AuthHeading;
