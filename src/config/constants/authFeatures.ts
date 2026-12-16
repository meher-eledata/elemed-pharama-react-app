// Auth feature switches. Single source for the idle-logout and OTP-preview gates.

// Idle logout clears the session, and logout wipes pharmacy carts and sales
// storage (see src/redux/store.ts), so it stays off until the product owner
// turns it on.
export const IDLE_LOGOUT_ENABLED: boolean = false;
export const IDLE_LOGOUT_MINUTES = 15;
// localStorage: last user activity (ms), shared by every tab. Stamped on login,
// cleared on logout, and set to IDLE_EXPIRED_MARKER by the tab that idles out first.
export const IDLE_LAST_ACTIVITY_KEY = 'pharma_last_activity';
export const IDLE_EXPIRED_MARKER = 'idle';
// sessionStorage: set by an idle logout so the login page shows the notice once.
export const IDLE_LOGOUT_NOTICE_KEY = 'pharma_idle_logout';

// Hosts that show the frontend-only OTP / SMS screens (no provider exists yet).
// The only build-time difference between the dev and qa bundles is the API URL,
// so the serving hostname is the signal: qa and prod never match.
const OTP_PREVIEW_HOSTS = ['localhost', '127.0.0.1', 'dev.elemed.co'];

export const isOtpPreview = (hostname: string = window.location.hostname): boolean =>
  OTP_PREVIEW_HOSTS.includes(hostname);
