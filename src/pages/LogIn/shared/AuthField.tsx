import React from 'react';
import { FormLabel, TextField, TextFieldProps } from '@mui/material';

type AuthFieldProps = Omit<TextFieldProps, 'label' | 'variant'> & { id: string; label: string };

/** Visible label above a full-width brand input; the label is tied to the input by id. */
const AuthField: React.FC<AuthFieldProps> = ({ id, label, ...props }) => (
  <div>
    <FormLabel htmlFor={id}>{label}</FormLabel>
    <TextField id={id} fullWidth {...props} />
  </div>
);

export default AuthField;
