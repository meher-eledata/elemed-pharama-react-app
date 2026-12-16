import React, { useState } from 'react';
import { Box, Button, Link } from '@mui/material';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { useResetPasswordMutation } from '../../../redux/slices/authSlice';
import { CREATE_PASSWORD_LABELS as L } from '../../../config/label/createPassword.labels';
import { getSaveError, isInvalidTokenError, isPasswordValid } from '../../../config/helpers/passwordHelpers';
import AuthHeading from '../shared/AuthHeading';
import AuthMessage from '../shared/AuthMessage';
import NewPasswordFields from '../shared/NewPasswordFields';
import StatusScreen from '../shared/StatusScreen';
import successIcon from '../../../assets/brand/icon-success.png';
import expiredIcon from '../../../assets/brand/icon-expired.png';

/** C3 new password (route /reset-password?token=) -> C4 password changed, or the expired-link state. */
const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const token = useSearchParams()[0].get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'form' | 'done' | 'expired'>(token ? 'form' : 'expired');
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const valid = isPasswordValid(password) && confirm === password;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!valid || !token) return;
    setError('');
    try {
      await resetPassword({ token, password }).unwrap();
      setStatus('done');
    } catch (err) {
      if (isInvalidTokenError(err)) setStatus('expired');
      else setError(getSaveError(err, L.RESET_ERROR));
    }
  };

  if (status === 'done') {
    return (
      <StatusScreen icon={successIcon} iconSize={64} title={L.RESET_DONE_TITLE} lead={L.RESET_DONE_LEAD}>
        <Button variant="contained" onClick={() => navigate('/')}>
          {L.GO_TO_LOGIN}
        </Button>
      </StatusScreen>
    );
  }

  if (status === 'expired') {
    return (
      <StatusScreen icon={expiredIcon} title={L.RESET_EXPIRED_TITLE} lead={L.RESET_EXPIRED_LEAD}>
        <Button variant="contained" onClick={() => navigate('/forgot-password')}>
          {L.RESET_EXPIRED_ACTION}
        </Button>
        <Link component={RouterLink} to="/">
          {L.BACK_TO_LOGIN}
        </Link>
      </StatusScreen>
    );
  }

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <AuthHeading title={L.RESET_TITLE} lead={L.RESET_LEAD} />
      <NewPasswordFields password={password} confirm={confirm} onPassword={setPassword} onConfirm={setConfirm} />
      {error && <AuthMessage tone="danger">{error}</AuthMessage>}
      <Button type="submit" variant="contained" fullWidth disabled={!valid || isLoading}>
        {isLoading ? L.SAVING : L.SAVE}
      </Button>
    </Box>
  );
};

export default ResetPassword;
