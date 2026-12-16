import React from 'react';
import { Box } from '@mui/material';
import AuthHeading from './AuthHeading';

interface StatusScreenProps {
  icon: string;
  iconSize?: number;
  title: string;
  lead: string;
  children: React.ReactNode;
}

/** Icon + heading + lead + actions: the A5, C4, D9 and D10 result screens. */
const StatusScreen: React.FC<StatusScreenProps> = ({ icon, iconSize = 56, title, lead, children }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '18px', alignItems: 'flex-start', '& > .MuiButton-root': { width: '100%' } }}>
    <Box component="img" src={icon} alt="" sx={{ width: iconSize, height: iconSize }} />
    <AuthHeading title={title} lead={lead} focus />
    {children}
  </Box>
);

export default StatusScreen;
