import React, { useState } from 'react';
import { Box, Button, FormLabel, Link, TextField, Alert, Snackbar } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { FORGOT_PASSWORD_LABELS } from '../../../config/label/forgotPassword.labels';
import { usePasswordRecoveryMutation } from '../../../redux/slices/authSlice';
import AuthHeading from '../AuthHeading';
import { brandSpacing } from '../../../theme/brandTokens';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [touched, setTouched] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [passwordRecovery, { isLoading }] = usePasswordRecoveryMutation();

  const validateUsername = (value: string) => {
    if (!value.trim()) return FORGOT_PASSWORD_LABELS.REQUIRED_ERROR;
    if (value.trim().length < 3) return FORGOT_PASSWORD_LABELS.INVALID_ERROR;
    return '';
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const error = validateUsername(username);
    setUsernameError(error);
    setTouched(true);

    if (!error) {
      try {
        const result = await passwordRecovery({ username: username.trim() }).unwrap();
        setShowSuccess(true);
        setErrorMessage('');
        // User should check their email and click the reset link
        // The link will redirect them to /reset-password?token=xxx
      } catch (error: any) {
        console.error('Password recovery error:', error);
        let errorMsg = FORGOT_PASSWORD_LABELS.ERROR_MESSAGE;

        if (error?.status === 404) {
          errorMsg = FORGOT_PASSWORD_LABELS.ERROR_UNAVAILABLE;
        } else if (error?.data?.message) {
          errorMsg = error.data.message;
        } else if (error?.data?.error) {
          errorMsg = error.data.error;
        } else if (error?.message) {
          errorMsg = error.message;
        }

        setErrorMessage(errorMsg);
        setShowError(true);
      }
    }
  };

  return (
    <>
      <AuthHeading title={FORGOT_PASSWORD_LABELS.TITLE} lead={FORGOT_PASSWORD_LABELS.DESCRIPTION} />

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ mt: brandSpacing.space6, display: 'flex', flexDirection: 'column', gap: brandSpacing.space4 }}
      >
        <div>
          <FormLabel htmlFor="forgot-username">{FORGOT_PASSWORD_LABELS.USERNAME_LABEL}</FormLabel>
          <TextField
            id="forgot-username"
            type="text"
            fullWidth
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (touched) setUsernameError(validateUsername(e.target.value));
            }}
            onBlur={() => {
              setTouched(true);
              setUsernameError(validateUsername(username));
            }}
            placeholder={FORGOT_PASSWORD_LABELS.USERNAME_PLACEHOLDER}
            error={!!usernameError}
            helperText={usernameError}
          />
        </div>

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isLoading}
          sx={{ mt: brandSpacing.space2 }}
        >
          {isLoading ? FORGOT_PASSWORD_LABELS.LOADING_MESSAGE : FORGOT_PASSWORD_LABELS.BUTTON_TEXT}
        </Button>
      </Box>

      <Link component={RouterLink} to="/" sx={{ display: 'inline-block', mt: brandSpacing.space3 }}>
        {FORGOT_PASSWORD_LABELS.BACK_TO_LOGIN}
      </Link>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={4000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowSuccess(false)}
          severity="success"
          sx={{ width: '100%' }}
        >
          {FORGOT_PASSWORD_LABELS.SUCCESS_MESSAGE}
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={showError}
        autoHideDuration={4000}
        onClose={() => setShowError(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowError(false)}
          severity="error"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ForgotPassword;
