import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { logout } from '../redux/slices/authSlice';
import { useLogoutMutation } from '../redux/slices/activityApi';
import {
  IDLE_LAST_ACTIVITY_KEY,
  IDLE_LOGOUT_ENABLED,
  IDLE_LOGOUT_MINUTES,
  IDLE_LOGOUT_NOTICE_KEY,
} from '../config/constants/authFeatures';

const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;
// Write the shared timestamp at most this often, however busy the mouse is.
const ACTIVITY_THROTTLE_MS = 5_000;
// How often to compare now with the last activity (also checked when the tab is shown again).
const CHECK_INTERVAL_MS = 15_000;
// Longest wait for the best-effort POST /api/logout before clearing the session anyway.
const LOGOUT_REQUEST_TIMEOUT_MS = 3_000;

/**
 * Logs the user out after IDLE_LOGOUT_MINUTES with no mouse/keyboard/touch/scroll
 * activity in ANY tab (last activity is shared through localStorage). The login
 * page shows the idle notice once via a sessionStorage flag. Does nothing at all
 * while IDLE_LOGOUT_ENABLED is false.
 */
export const useIdleLogout = (): void => {
  const dispatch = useDispatch<AppDispatch>();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const [logoutRequest] = useLogoutMutation();

  useEffect(() => {
    if (!IDLE_LOGOUT_ENABLED || !isAuthenticated) return undefined;

    const limitMs = IDLE_LOGOUT_MINUTES * 60_000;
    const stamp = (now: number) => localStorage.setItem(IDLE_LAST_ACTIVITY_KEY, String(now));
    let lastWrite = 0;
    let finished = false;

    const onActivity = () => {
      const now = Date.now();
      if (now - lastWrite < ACTIVITY_THROTTLE_MS) return;
      lastWrite = now;
      stamp(now);
    };

    const check = () => {
      if (finished) return;
      const last = Number(localStorage.getItem(IDLE_LAST_ACTIVITY_KEY));
      if (!last) {
        // Another tab logged out (logout clears the key): follow it.
        finished = true;
        dispatch(logout());
        return;
      }
      if (Date.now() - last < limitMs) return;
      finished = true;
      sessionStorage.setItem(IDLE_LOGOUT_NOTICE_KEY, '1');
      // Record the logout server-side while the token is still valid, but never wait long for it.
      const done = () => dispatch(logout());
      Promise.race([
        logoutRequest().unwrap(),
        new Promise((resolve) => setTimeout(resolve, LOGOUT_REQUEST_TIMEOUT_MS)),
      ]).then(done, done);
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };

    if (!localStorage.getItem(IDLE_LAST_ACTIVITY_KEY)) stamp(Date.now());
    check();
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(check, CHECK_INTERVAL_MS);

    return () => {
      clearInterval(timer);
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity, { capture: true }));
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isAuthenticated, dispatch, logoutRequest]);
};
