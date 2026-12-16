import React, { useState } from 'react';
import { Button, InputAdornment, TextFieldProps } from '@mui/material';
import AuthField from './AuthField';
import { brandColors } from '../../../theme/brandTokens';
import { AUTH_LABELS } from '../../../config/label/auth.labels';

type PasswordFieldProps = Omit<TextFieldProps, 'label' | 'variant' | 'type'> & { id: string; label: string };

/** Password input with the in-field Show / Hide text button from the design. */
const PasswordField: React.FC<PasswordFieldProps> = (props) => {
  const [visible, setVisible] = useState(false);
  return (
    <AuthField
      {...props}
      type={visible ? 'text' : 'password'}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end" sx={{ ml: 0 }}>
            <Button
              aria-controls={props.id}
              aria-label={visible ? AUTH_LABELS.HIDE_PASSWORD_ARIA : AUTH_LABELS.SHOW_PASSWORD_ARIA}
              onClick={() => setVisible((v) => !v)}
              sx={{
                minHeight: 40,
                height: 40,
                minWidth: 0,
                px: '12px',
                borderRadius: '10px',
                bgcolor: brandColors.iris50,
                color: brandColors.iris700,
                fontSize: '14px',
                '&:hover': { bgcolor: brandColors.iris100 },
              }}
            >
              {visible ? AUTH_LABELS.HIDE_PASSWORD : AUTH_LABELS.SHOW_PASSWORD}
            </Button>
          </InputAdornment>
        ),
      }}
    />
  );
};

export default PasswordField;
