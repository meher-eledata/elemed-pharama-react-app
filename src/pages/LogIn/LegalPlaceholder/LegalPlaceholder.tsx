import React from 'react';
import { Box, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import AuthHeading from '../shared/AuthHeading';
import { AUTH_LABELS as A } from '../../../config/label/auth.labels';
import { LOGIN_LABELS as L } from '../../../config/label/loginLabels';

/** Stand-in for the Terms of Service / Privacy Policy pages until they are published. */
const LegalPlaceholder: React.FC<{ title: string }> = ({ title }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
    <AuthHeading title={title} lead={A.LEGAL_PREPARING} />
    <Link component={RouterLink} to="/">
      {L.BACK_TO_LOGIN}
    </Link>
  </Box>
);

export default LegalPlaceholder;
