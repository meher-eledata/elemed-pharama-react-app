import React from 'react';
import { Box } from '@mui/material';
import { brandColors } from '../../../theme/brandTokens';
import noticeIcon from '../../../assets/brand/elemed-icon-tile-iris300.svg';

interface AuthMessageProps {
  tone: 'danger' | 'info';
  children: React.ReactNode;
}

/** Inline danger alert (role=alert) or iris notice with the brand tile (role=status). */
const AuthMessage: React.FC<AuthMessageProps> = ({ tone, children }) =>
  tone === 'danger' ? (
    <Box
      role="alert"
      sx={{
        bgcolor: brandColors.danger50,
        color: brandColors.danger700,
        borderRadius: '12px',
        p: '12px 14px',
        fontSize: '15px',
        fontWeight: 500,
        lineHeight: 1.45,
      }}
    >
      {children}
    </Box>
  ) : (
    <Box
      role="status"
      sx={{
        bgcolor: brandColors.iris50,
        borderRadius: '12px',
        p: '12px 16px',
        fontSize: '15px',
        lineHeight: 1.45,
        display: 'flex',
        gap: '10px',
        alignItems: 'flex-start',
      }}
    >
      <Box component="img" src={noticeIcon} alt="" sx={{ width: 18, height: 18, mt: '2px', flex: 'none' }} />
      <span>{children}</span>
    </Box>
  );

export default AuthMessage;
