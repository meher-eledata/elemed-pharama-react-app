import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  FormLabel,
  TextField,
  IconButton,
  InputAdornment,
  Link,
  Alert,
  Snackbar,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Visibility from "@mui/icons-material/VisibilityOutlined";
import VisibilityOff from "@mui/icons-material/VisibilityOffOutlined";
import { useLoginMutation, setCredentials } from "../../../redux/slices/authSlice";
import { useDispatch } from "react-redux";

import { LOGIN_LABELS } from "../../../config/label/loginLabels";
import { LOGIN_CONSTANTS } from "../../../config/constants/loginConstants";
import { getLoginGreeting, handleLoginEffect } from "../../../config/helpers/loginHandlers";
import AuthHeading from "../AuthHeading";
import { brandSpacing } from "../../../theme/brandTokens";

const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [greeting] = useState(() => getLoginGreeting());
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  const [login, { isLoading, isSuccess, isError, error, data }] =
    useLoginMutation();

  useEffect(() => {
    handleLoginEffect({
      isSuccess,
      isError,
      data,
      error,
      dispatch,
      navigate,
      setSnackbarMessage,
      setSnackbarSeverity,
      setSnackbarOpen,
    });
  }, [isSuccess, isError, data, error, dispatch, navigate]);

  const validate = () => {
    const newErrors: { username?: string; password?: string } = {};
    if (!username.trim()) newErrors.username = LOGIN_LABELS.USERNAME_REQUIRED;
    if (!password.trim()) newErrors.password = LOGIN_LABELS.PASSWORD_REQUIRED;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const response = await login({
        username: username.trim(),
        password: password.trim(),
      }).unwrap();

      // Set credentials before navigating
      dispatch(setCredentials(response));

      const userRole = response?.user?.role;
      const isAdmin = userRole === 0 || userRole === '0' || String(userRole).toLowerCase() === 'admin';

      if (isAdmin) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch {
      // The failure message is owned by handleLoginEffect (via the mutation's
      // error state), so it is set in exactly one place.
    }
  };

  return (
    <>
      <AuthHeading title={greeting} lead={LOGIN_LABELS.LEAD} />

      <Box
        component="form"
        noValidate
        onSubmit={handleSignIn}
        sx={{ mt: brandSpacing.space6, display: "flex", flexDirection: "column", gap: brandSpacing.space4 }}
      >
        <div>
          <FormLabel htmlFor="login-username">{LOGIN_LABELS.USERNAME_LABEL}</FormLabel>
          <TextField
            id="login-username"
            placeholder={LOGIN_LABELS.USERNAME_PLACEHOLDER}
            type="text"
            fullWidth
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={!!errors.username}
            helperText={errors.username}
            autoComplete="off"
          />
        </div>

        <div>
          <FormLabel htmlFor="login-password">{LOGIN_LABELS.PASSWORD_LABEL}</FormLabel>
          <TextField
            id="login-password"
            placeholder={LOGIN_LABELS.PASSWORD_PLACEHOLDER}
            type={showPassword ? "text" : "password"}
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={!!errors.password}
            helperText={errors.password}
            autoComplete="new-password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? LOGIN_LABELS.HIDE_PASSWORD : LOGIN_LABELS.SHOW_PASSWORD}
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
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
          {isLoading
            ? LOGIN_LABELS.LOGIN_BUTTON_LOADING
            : LOGIN_LABELS.LOGIN_BUTTON}
        </Button>
      </Box>

      <Link component={RouterLink} to="/forgot-password" sx={{ display: "inline-block", mt: brandSpacing.space3 }}>
        {LOGIN_LABELS.FORGOT_PASSWORD}
      </Link>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={LOGIN_CONSTANTS.SNACKBAR_AUTO_HIDE}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default LoginForm;
