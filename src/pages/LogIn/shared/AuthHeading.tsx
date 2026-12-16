import React from 'react';
import { Box, Typography } from '@mui/material';

interface AuthHeadingProps {
  title: string;
  lead?: string;
}

/** h1 + optional lead line used by every auth screen. */
const AuthHeading: React.FC<AuthHeadingProps> = ({ title, lead }) => (
  <Box>
    <Typography variant="h1">{title}</Typography>
    {lead && (
      <Typography sx={{ mt: '8px', fontSize: '17px', lineHeight: 1.5, color: 'text.secondary' }}>{lead}</Typography>
    )}
  </Box>
);

export default AuthHeading;
