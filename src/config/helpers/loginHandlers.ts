import { NavigateFunction } from "react-router-dom";
import { AppDispatch } from "../../redux/store"; // adjust path to your store
import { setCredentials } from "../../redux/slices/authSlice";
import { LOGIN_LABELS } from "../label/loginLabels";
import { LOGIN_CONSTANTS } from "../constants/loginConstants";

/** Login heading for the local time of day: before 12, before 17, otherwise evening. */
export const getLoginGreeting = (now: Date = new Date()): string => {
  const hour = now.getHours();
  const greeting =
    hour < 12
      ? LOGIN_LABELS.GREETING_MORNING
      : hour < 17
        ? LOGIN_LABELS.GREETING_AFTERNOON
        : LOGIN_LABELS.GREETING_EVENING;
  return `${greeting} ${LOGIN_LABELS.GREETING_SUFFIX}`;
};

/**
 * The one place a failed login becomes user-facing copy:
 * 401 -> invalid credentials; 400 with a server `error` -> that message;
 * anything else (5xx, network/FETCH_ERROR, no status) -> the generic default.
 */
export const getLoginErrorMessage = (error: unknown): string => {
  const { status, data } = (error ?? {}) as { status?: unknown; data?: { error?: unknown } };
  if (status === 401) return LOGIN_LABELS.ERROR_INVALID_CREDENTIALS;
  if (status === 400 && typeof data?.error === "string" && data.error) return data.error;
  return LOGIN_LABELS.ERROR_DEFAULT;
};

interface HandleLoginEffectParams {
  isSuccess: boolean;
  isError: boolean;
  data?: any;
  error?: any;
  dispatch: AppDispatch;
  navigate: NavigateFunction;
  setSnackbarMessage: (msg: string) => void;
  setSnackbarSeverity: (severity: "success" | "error") => void;
  setSnackbarOpen: (open: boolean) => void;
}

export const handleLoginEffect = ({
  isSuccess,
  isError,
  data,
  error,
  dispatch,
  navigate,
  setSnackbarMessage,
  setSnackbarSeverity,
  setSnackbarOpen,
}: HandleLoginEffectParams) => {
  if (isSuccess && data) {
    dispatch(setCredentials(data));
    setSnackbarMessage(LOGIN_LABELS.SUCCESS_MESSAGE);
    setSnackbarSeverity("success");
    setSnackbarOpen(true);

    const userRole = data?.user?.role;
    const isAdmin =
      userRole === 0 ||
      userRole === '0' ||
      String(userRole).toLowerCase() === 'admin';

    if (isAdmin) {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }

    return;
  }

  if (isError) {
    setSnackbarMessage(getLoginErrorMessage(error));
    setSnackbarSeverity("error");
    setSnackbarOpen(true);
  }
};
