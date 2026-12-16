import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { logout } from '../redux/slices/authSlice';
import { useLogoutMutation } from '../redux/slices/activityApi';
import {
  IDLE_EXPIRED_MARKER,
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
 * activity in ANY tab. The shared localStorage key holds the last activity time,
 * IDLE_EXPIRED_MARKER once a tab has idled out, or nothing after a logout:
 * - the first tab to see the time expire writes the marker, sends POST /api/logout
 *   and logs out; other tabs see the marker (via the `storage` event or their own
 *   check) and log out without a second request;
 * - a removed key means another tab logged out, so this tab follows.
 * The login page shows the idle notice once via a sessionStorage flag.
 */
export const useIdleLogoutTimer = (): void => {
  const dispatch = useDispatch<AppDispatch>();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const [logoutRequest] = useLogoutMutation();

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const limitMs = IDLE_LOGOUT_MINUTES * 60_000;
    const stamp = (now: number) => localStorage.setItem(IDLE_LAST_ACTIVITY_KEY, String(now));
    let lastWrite = 0;
    let finished = false;
    let requestTimer: ReturnType<typeof setTimeout> | undefined;

    const follow = (idle: boolean) => {
      finished = true;
      if (idle) sessionStorage.setItem(IDLE_LOGOUT_NOTICE_KEY, '1');
      dispatch(logout());
    };

    const lead = () => {
      finished = true;
      localStorage.setItem(IDLE_LAST_ACTIVITY_KEY, IDLE_EXPIRED_MARKER);
      sessionStorage.setItem(IDLE_LOGOUT_NOTICE_KEY, '1');
      // Record the logout server-side while the token is still valid, but never wait long for it.
      const timeout = new Promise((resolve) => {
        requestTimer = setTimeout(resolve, LOGOUT_REQUEST_TIMEOUT_MS);
      });
      const done = () => {
        clearTimeout(requestTimer);
        dispatch(logout());
      };
      Promise.race([logoutRequest().unwrap(), timeout]).then(done, done);
    };

    const check = () => {
      if (finished) return;
      const raw = localStorage.getItem(IDLE_LAST_ACTIVITY_KEY);
      if (raw === null) follow(false);
      else if (raw === IDLE_EXPIRED_MARKER) follow(true);
      else if (Date.now() - Number(raw) >= limitMs) lead();
    };

    const onActivity = () => {
      const now = Date.now();
      if (finished || now - lastWrite < ACTIVITY_THROTTLE_MS) return;
      lastWrite = now;
      stamp(now);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === IDLE_LAST_ACTIVITY_KEY || e.key === null) check();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };

    if (localStorage.getItem(IDLE_LAST_ACTIVITY_KEY) === null) stamp(Date.now());
    check();
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true, capture: true }));
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(check, CHECK_INTERVAL_MS);

    return () => {
      clearInterval(timer);
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity, { capture: true }));
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isAuthenticated, dispatch, logoutRequest]);
};

const noop = (): void => undefined;

/** Idle logout for every authenticated page; a literal no-op while IDLE_LOGOUT_ENABLED is false. */
export const useIdleLogout = IDLE_LOGOUT_ENABLED ? useIdleLogoutTimer : noop;
