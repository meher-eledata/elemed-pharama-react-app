import React, { useState } from 'react';
import { Box, Button, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { FORGOT_PASSWORD_LABELS as L } from '../../../config/label/forgotPassword.labels';
import { OTP_LABELS } from '../../../config/label/otp.labels';
import { usePasswordRecoveryMutation } from '../../../redux/slices/authSlice';
import { isOtpPreview } from '../../../config/constants/authFeatures';
import { LOGIN_CONSTANTS } from '../../../config/constants/loginConstants';
import { LOGIN_LABELS } from '../../../config/label/loginLabels';
import { maskMobile } from '../../../config/helpers/loginHandlers';
import AuthHeading from '../shared/AuthHeading';
import AuthField from '../shared/AuthField';
import AuthMessage from '../shared/AuthMessage';
import SegmentedControl from '../shared/SegmentedControl';
import ResendLink from '../shared/ResendLink';
import ContactField, { ContactVia, contactError, VIA_OPTIONS } from '../OtpPreview/ContactField';

// Exact backend 400 text for an unknown user ID.
const USER_NOT_FOUND_ERROR = 'User is not found.';

const column = { display: 'flex', flexDirection: 'column', gap: '22px' } as const;

const BackToLogin: React.FC = () => (
  <Link component={RouterLink} to="/">
    {L.BACK_TO_LOGIN}
  </Link>
);

const recoveryError = (err: unknown): string => {
  const { status, data } = (err ?? {}) as { status?: unknown; data?: { error?: unknown } };
  if (status === 404) return L.ERROR_UNAVAILABLE;
  if (status === 400 && data?.error === USER_NOT_FOUND_ERROR) return L.ERROR_USER_NOT_FOUND;
  if (status === 400 && data?.error === LOGIN_CONSTANTS.DEACTIVATED_ERROR) return LOGIN_LABELS.ERROR_DEACTIVATED;
  return L.ERROR_MESSAGE;
};

/**
 * C1 forgot password -> C2-E "Check your email" (POST /api/send-password-change-email).
 * In preview the segmented control adds a Mobile tab that leads to a stub C2 "Check your phone";
 * the Email tab stays this real user-ID form.
 */
const ForgotPassword: React.FC = () => {
  const preview = isOtpPreview();
  const [via, setVia] = useState<ContactVia>('email');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState<ContactVia | null>(null);
  const [sentAgain, setSentAgain] = useState(false);
  // True once C1 is shown again from "Change number", so focus goes to its heading.
  const [returned, setReturned] = useState(false);
  const [passwordRecovery, { isLoading }] = usePasswordRecoveryMutation();

  const sendEmail = async () => {
    setError('');
    try {
      await passwordRecovery({ username: username.trim() }).unwrap();
      return true;
    } catch (err) {
      setError(recoveryError(err));
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (via === 'mobile') {
      const err = contactError('mobile', mobile);
      setFieldError(err);
      if (!err) setSent('mobile');
      return;
    }
    const err = username.trim() ? '' : L.REQUIRED_ERROR;
    setFieldError(err);
    if (!err && (await sendEmail())) setSent('email');
  };

  if (sent === 'email') {
    return (
      <Box sx={column}>
        <AuthHeading title={L.SENT_TITLE} lead={L.SENT_LEAD} focus />
        {error && <AuthMessage tone="danger">{error}</AuthMessage>}
        {sentAgain && !error && <AuthMessage tone="info">{L.SENT_AGAIN}</AuthMessage>}
        <Link
          component="button"
          type="button"
          disabled={isLoading}
          onClick={async () => setSentAgain(await sendEmail())}
        >
          {isLoading ? L.LOADING_MESSAGE : L.SEND_AGAIN}
        </Link>
        <BackToLogin />
      </Box>
    );
  }

  if (sent === 'mobile') {
    return (
      <>
        <AuthMessage tone="info">{OTP_LABELS.PREVIEW_LINKS}</AuthMessage>
        <Box sx={column}>
          <AuthHeading title={OTP_LABELS.PHONE_TITLE} lead={OTP_LABELS.phoneLead(maskMobile(mobile))} focus />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <Link
              component="button"
              type="button"
              onClick={() => {
                setSent(null);
                setReturned(true);
              }}
            >
              {OTP_LABELS.CHANGE_NUMBER}
            </Link>
            <ResendLink label={OTP_LABELS.RESEND_LINK} onResend={() => undefined} />
          </Box>
          <BackToLogin />
        </Box>
      </>
    );
  }

  return (
    <>
      {preview && via === 'mobile' && <AuthMessage tone="info">{OTP_LABELS.PREVIEW_LINKS}</AuthMessage>}
      <Box component="form" noValidate onSubmit={handleSubmit} sx={column}>
        <AuthHeading title={L.TITLE} lead={preview ? L.LEAD_CHOOSE : L.LEAD} focus={returned} />
        {preview && (
          <SegmentedControl
            label={OTP_LABELS.SEND_TO}
            value={via}
            options={VIA_OPTIONS}
            onChange={(v) => {
              setVia(v);
              setFieldError('');
              setError('');
            }}
          />
        )}
        {via === 'mobile' ? (
          <ContactField via="mobile" value={mobile} error={fieldError} onChange={setMobile} />
        ) : (
          <AuthField
            id="forgot-username"
            label={L.USERNAME_LABEL}
            placeholder={L.USERNAME_PLACEHOLDER}
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError('');
            }}
            error={!!fieldError}
            helperText={fieldError || undefined}
          />
        )}
        {error && <AuthMessage tone="danger">{error}</AuthMessage>}
        <Button type="submit" variant="contained" fullWidth disabled={isLoading}>
          {isLoading ? L.LOADING_MESSAGE : L.BUTTON_TEXT}
        </Button>
        <Typography sx={{ fontSize: '14px', lineHeight: 1.5, color: 'text.secondary' }}>
          {preview ? L.HELP_PREVIEW : L.HELP}
        </Typography>
        <BackToLogin />
      </Box>
    </>
  );
};

export default ForgotPassword;
