import React from 'react';
import { Typography } from '@mui/material';
import { ValidationErrorContainer, ValidationErrorBox } from '../SalesPage.styles';
import { brandColors } from '../../../theme/brandTokens';
import { AlertIcon } from '../../../components/icons/brand';

interface ValidationErrorAlertProps {
  error: string;
}

const ValidationErrorAlert: React.FC<ValidationErrorAlertProps> = ({ error }) => {
  if (!error) return null;

  return (
    <ValidationErrorContainer role="alert">
      <ValidationErrorBox>
        <Typography 
          variant="body2" 
          sx={{ 
            color: brandColors.danger700,
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            maxWidth: '400px',
            lineHeight: 1.5,
          }}
        >
          <AlertIcon size={20} tone="danger" />
          {error}
        </Typography>
      </ValidationErrorBox>
    </ValidationErrorContainer>
  );
};

export default ValidationErrorAlert;
