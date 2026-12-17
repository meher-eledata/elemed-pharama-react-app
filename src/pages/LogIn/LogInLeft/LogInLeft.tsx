import React, { useEffect, useState } from 'react';
import { Box, Button, Link, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useLoginMutation, setCredentials } from '../../../redux/slices/authSlice';
import { LOGIN_LABELS as L } from '../../../config/label/loginLabels';
import { formatLockedUntil, getHomeRoute, getLoginFailure } from '../../../config/helpers/loginHandlers';
import { IDLE_LOGOUT_NOTICE_KEY, isOtpPreview } from '../../../config/constants/authFeatures';
import AuthHeading from '../shared/AuthHeading';
import AuthField from '../shared/AuthField';
import PasswordField from '../shared/PasswordField';
import AuthMessage from '../shared/AuthMessage';
import StatusScreen from '../shared/StatusScreen';
import LegalNotice from '../shared/LegalNotice';
import OtpLogin from '../OtpPreview/OtpLogin';
import warningIcon from '../../../assets/brand/icon-warning.png';

type FieldErrors = { username?: string; password?: string };

/** A1 log in, with A4 (inline error), A5 (locked) and A6 (idle notice). Success goes straight home (A3). */
const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [locked, setLocked] = useState<{ until?: string } | null>(null);
  const [otp, setOtp] = useState(false);
  // True once A1 is shown again after A5 or the OTP screens, so focus goes to its heading.
  const [returned, setReturned] = useState(false);
  // Read-only here; cleared in the effect so StrictMode's double render keeps it.
  const [idleNotice] = useState(() => sessionStorage.getItem(IDLE_LOGOUT_NOTICE_KEY) === '1');

  useEffect(() => {
    sessionStorage.removeItem(IDLE_LOGOUT_NOTICE_KEY);
  }, []);

  const requiredErrors = (forceBoth: boolean): FieldErrors => ({
    username: forceBoth || !username.trim() ? L.USERNAME_REQUIRED : undefined,
    password: forceBoth || !password ? L.PASSWORD_REQUIRED : undefined,
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const errs = requiredErrors(false);
    setFieldErrors(errs);
    if (errs.username || errs.password) return;

    try {
      const response = await login({ username: username.trim(), password }).unwrap();
      dispatch(setCredentials(response));
      navigate(getHomeRoute(response.user));
    } catch (err) {
      const failure = getLoginFailure(err);
      if (failure.kind === 'locked') setLocked({ until: formatLockedUntil(failure.lockedUntil) });
      else if (failure.kind === 'required') setFieldErrors(requiredErrors(!!username.trim() && !!password));
      else setError(failure.message);
    }
  };

  if (locked) {
    return (
      <StatusScreen
        icon={warningIcon}
        title={L.LOCKED_TITLE}
        lead={L.LOCKED_LEAD + (locked.until ? L.lockedUntil(locked.until) : '')}
      >
        <Button variant="contained" onClick={() => navigate('/forgot-password')}>
          {L.LOCKED_RESET}
        </Button>
        <Typography sx={{ fontSize: '15px', color: 'text.secondary' }}>{L.LOCKED_HELP}</Typography>
        <Link
          component="button"
          type="button"
          onClick={() => {
            setLocked(null);
            setReturned(true);
          }}
        >
          {L.BACK_TO_LOGIN}
        </Link>
      </StatusScreen>
    );
  }

  if (otp) {
    return (
      <OtpLogin
        onPasswordLogin={() => {
          setOtp(false);
          setReturned(true);
        }}
      />
    );
  }

  return (
    <>
      {idleNotice && <AuthMessage tone="info">{L.IDLE_NOTICE}</AuthMessage>}
      <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <Box sx={{ mb: '40px' }}>
          <AuthHeading title={L.TITLE} focus={returned} />
        </Box>
        <AuthField
          id="login-username"
          label={L.USERNAME_LABEL}
          placeholder={L.USERNAME_PLACEHOLDER}
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          error={!!fieldErrors.username}
          helperText={fieldErrors.username}
        />
        <PasswordField
          id="login-password"
          label={L.PASSWORD_LABEL}
          placeholder={L.PASSWORD_PLACEHOLDER}
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
          error={!!fieldErrors.password}
          helperText={fieldErrors.password}
        />
        {error && <AuthMessage tone="danger">{error}</AuthMessage>}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Button type="submit" variant="contained" fullWidth disabled={isLoading}>
            {isLoading ? L.LOGIN_BUTTON_LOADING : L.LOGIN_BUTTON}
          </Button>
          <LegalNotice action={L.LOGIN_BUTTON} />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <Link component={RouterLink} to="/forgot-password">
            {L.FORGOT_PASSWORD}
          </Link>
          {isOtpPreview() && (
            <Link component="button" type="button" onClick={() => setOtp(true)}>
              {L.OTP_INSTEAD}
            </Link>
          )}
        </Box>
      </Box>
    </>
  );
};

export default LoginForm;
