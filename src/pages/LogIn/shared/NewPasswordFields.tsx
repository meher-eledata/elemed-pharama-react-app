import React from 'react';
import PasswordField from './PasswordField';
import PasswordChecklist from './PasswordChecklist';
import { CREATE_PASSWORD_LABELS as L } from '../../../config/label/createPassword.labels';

interface NewPasswordFieldsProps {
  password: string;
  confirm: string;
  onPassword: (value: string) => void;
  onConfirm: (value: string) => void;
}

/** New password + live checklist + "Type it again" with the mismatch message (C3, D7). */
const NewPasswordFields: React.FC<NewPasswordFieldsProps> = ({ password, confirm, onPassword, onConfirm }) => {
  const mismatch = confirm.length > 0 && confirm !== password;
  return (
    <>
      <PasswordField
        id="new-password"
        label={L.NEW_PASSWORD_LABEL}
        placeholder={L.NEW_PASSWORD_PLACEHOLDER}
        autoComplete="new-password"
        value={password}
        onChange={(e) => onPassword(e.target.value)}
      />
      <PasswordChecklist password={password} />
      <PasswordField
        id="confirm-password"
        label={L.CONFIRM_PASSWORD_LABEL}
        placeholder={L.CONFIRM_PASSWORD_PLACEHOLDER}
        autoComplete="new-password"
        value={confirm}
        onChange={(e) => onConfirm(e.target.value)}
        error={mismatch}
        helperText={mismatch ? L.PASSWORDS_MISMATCH : undefined}
      />
    </>
  );
};

export default NewPasswordFields;
