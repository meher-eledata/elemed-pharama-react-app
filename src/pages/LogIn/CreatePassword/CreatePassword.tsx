import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  FormLabel,
  IconButton,
  InputAdornment,
  Link,
  Alert,
  Snackbar,
} from '@mui/material';
import Visibility from '@mui/icons-material/VisibilityOutlined';
import VisibilityOff from '@mui/icons-material/VisibilityOffOutlined';
import { CREATE_PASSWORD_LABELS } from "../../../config/label/createPassword.labels";
import { CREATE_PASSWORD_CONSTANTS } from '../../../config/constants/createPassword.constants';
import { useResetPasswordMutation, useCreatePasswordMutation } from '../../../redux/slices/authSlice';
import AuthHeading from '../AuthHeading';
import { brandSpacing } from '../../../theme/brandTokens';

const CreatePassword: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  // Decode token in case it's URL-encoded
  const rawToken = searchParams.get('token');
  const token = rawToken ? decodeURIComponent(rawToken) : null;
  
  // Determine if this is reset password or create password flow
  const isResetPassword = location.pathname === '/reset-password';
  const isCreatePassword = location.pathname === '/create-password' || 
                           location.pathname === '/Create-password' || 
                           location.pathname === '/accept-invite';

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showErrorSnackbar, setShowErrorSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  type PasswordMatchState = 'match' | 'mismatch' | null;
  const [passwordMatchState, setPasswordMatchState] = useState<PasswordMatchState>(null);
  const [passwordValidationError, setPasswordValidationError] = useState<string | null>(null);

  const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();
  const [createPassword, { isLoading: isCreating }] = useCreatePasswordMutation();
  
  const isLoading = isResetting || isCreating;

  // Live password validation
  useEffect(() => {
    const { PASSWORD_REGEX } = CREATE_PASSWORD_CONSTANTS;
    
    if (!newPassword) {
      setPasswordValidationError(null);
      return;
    }

    if (!PASSWORD_REGEX.test(newPassword)) {
      setPasswordValidationError(CREATE_PASSWORD_LABELS.ERROR_INVALID);
    } else {
      setPasswordValidationError(null);
    }
  }, [newPassword]);

  // Password match validation
  useEffect(() => {
    if (!newPassword && !confirmPassword) {
      setPasswordMatchState(null);
      return;
    }

    if (!confirmPassword) {
      setPasswordMatchState(null);
      return;
    }

    setPasswordMatchState(newPassword === confirmPassword ? 'match' : 'mismatch');
  }, [newPassword, confirmPassword]);

  const handleClickShowNewPassword = () => setShowNewPassword((prev) => !prev);
  const handleMouseDownNewPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const handleClickShowConfirmPassword = () =>
    setShowConfirmPassword((prev) => !prev);
  const handleMouseDownConfirmPassword = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
  };

  const handleConfirmPasswordClick = async () => {
    const { PASSWORD_REGEX } = CREATE_PASSWORD_CONSTANTS;

    // Clear previous errors
    setError(null);
    setErrorMessage('');

    // Validate password
    if (!newPassword) {
      setError(CREATE_PASSWORD_LABELS.ERROR_REQUIRED);
      return;
    }

    if (!PASSWORD_REGEX.test(newPassword)) {
      setError(CREATE_PASSWORD_LABELS.ERROR_INVALID);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(CREATE_PASSWORD_LABELS.ERROR_MISMATCH);
      return;
    }

    // Call appropriate API based on the flow
    try {
      if (isResetPassword) {
        await resetPassword({
          token: token || '',
          password: newPassword,
        }).unwrap();
      } else if (isCreatePassword) {
        await createPassword({
          token: token || '',
          password: newPassword,
        }).unwrap();
      } else {
        throw new Error('Invalid route');
      }

      setShowSuccess(true);
      setError(null);
      
      // Navigate to login page after successful password operation
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error: any) {
      console.error('Password reset/create error:', error);
      console.error('Error status:', error?.status);
      console.error('Error data:', error?.data);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      
      let message = '';
      
      if (error?.data) {
        if (typeof error.data === 'string') {
          message = error.data;
        } else if (error.data?.error) {
          message = error.data.error;
        } else if (error.data?.message) {
          message = error.data.message;
        } else if (error.data?.detail) {
          message = error.data.detail;
        }
      }
      
      if (!message && error?.message) {
        message = error.message;
      }
      
      // Fallback message with more context
      if (!message) {
        if (error?.status === 400) {
          message = CREATE_PASSWORD_LABELS.ERROR_LINK_INVALID;
        } else if (isResetPassword) {
          message = CREATE_PASSWORD_LABELS.ERROR_RESET_FAILED;
        } else if (isCreatePassword) {
          message = CREATE_PASSWORD_LABELS.ERROR_CREATE_FAILED;
        } else {
          message = CREATE_PASSWORD_LABELS.ERROR_DEFAULT;
        }
      }
      
      setErrorMessage(message);
      setShowErrorSnackbar(true);
      setError(message);
    }
  };

  const title = isResetPassword ? CREATE_PASSWORD_LABELS.RESET_TITLE : CREATE_PASSWORD_LABELS.TITLE;
  const description = isResetPassword
    ? CREATE_PASSWORD_LABELS.RESET_DESCRIPTION
    : CREATE_PASSWORD_LABELS.DESCRIPTION;

  return (
    <>
      <AuthHeading title={title} lead={description} />

      <Box
        component="form"
        noValidate
        onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          handleConfirmPasswordClick();
        }}
        sx={{ mt: brandSpacing.space6, display: 'flex', flexDirection: 'column', gap: brandSpacing.space4 }}
      >
        <div>
          <FormLabel htmlFor="new-password">{CREATE_PASSWORD_LABELS.NEW_PASSWORD_LABEL}</FormLabel>
          <TextField
            id="new-password"
            fullWidth
            type={showNewPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={!!passwordValidationError}
            helperText={passwordValidationError ?? CREATE_PASSWORD_LABELS.PASSWORD_HINT}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showNewPassword ? CREATE_PASSWORD_LABELS.HIDE_PASSWORD : CREATE_PASSWORD_LABELS.SHOW_PASSWORD}
                    onClick={handleClickShowNewPassword}
                    onMouseDown={handleMouseDownNewPassword}
                    edge="end"
                  >
                    {showNewPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </div>

        <div>
          <FormLabel htmlFor="confirm-password">{CREATE_PASSWORD_LABELS.CONFIRM_PASSWORD_LABEL}</FormLabel>
          <TextField
            id="confirm-password"
            fullWidth
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            helperText={
              passwordMatchState &&
              (passwordMatchState === 'match'
                ? CREATE_PASSWORD_LABELS.PASSWORDS_MATCH
                : CREATE_PASSWORD_LABELS.PASSWORDS_MISMATCH)
            }
            FormHelperTextProps={{
              sx: { color: passwordMatchState === 'match' ? 'success.main' : 'error.main' },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showConfirmPassword ? CREATE_PASSWORD_LABELS.HIDE_PASSWORD : CREATE_PASSWORD_LABELS.SHOW_PASSWORD}
                    onClick={handleClickShowConfirmPassword}
                    onMouseDown={handleMouseDownConfirmPassword}
                    edge="end"
                  >
                    {showConfirmPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </div>

        {error && (
          <Typography variant="body2" color="error">
            {error}
          </Typography>
        )}

        <Button
          variant="contained"
          size="large"
          fullWidth
          type="submit"
          disabled={
            isLoading ||
            !newPassword ||
            !!passwordValidationError ||
            newPassword !== confirmPassword ||
            !token
          }
          sx={{ mt: brandSpacing.space2 }}
        >
          {isLoading
            ? CREATE_PASSWORD_LABELS.LOADING_TEXT
            : isResetPassword
              ? CREATE_PASSWORD_LABELS.RESET_BUTTON_TEXT
              : CREATE_PASSWORD_LABELS.BUTTON_TEXT}
        </Button>
      </Box>

      <Link component={RouterLink} to="/" sx={{ display: 'inline-block', mt: brandSpacing.space3 }}>
        {CREATE_PASSWORD_LABELS.BACK_TO_LOGIN}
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
          {isResetPassword ? CREATE_PASSWORD_LABELS.SUCCESS_RESET : CREATE_PASSWORD_LABELS.SUCCESS_CREATE}
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={showErrorSnackbar}
        autoHideDuration={4000}
        onClose={() => setShowErrorSnackbar(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowErrorSnackbar(false)}
          severity="error"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CreatePassword;