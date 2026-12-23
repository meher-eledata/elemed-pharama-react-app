// Elemed brand tokens v1, mirrored from the brand kit's elemed-design-tokens.json.
// Keep values in sync with that file; it is the source of truth.

export const brandColors = {
  iris50: '#F5F4FE',
  iris100: '#EAE8FD',
  iris200: '#D3CEFA',
  iris300: '#B7B0F7',
  iris400: '#A49CF3',
  iris700: '#4A3FC0',
  apricot50: '#FEF1E8',
  apricot400: '#F5A26B',
  apricot700: '#A34B16',
  ink: '#1E1B2E',
  slate: '#5E5B70',
  line: '#E7E5EF',
  surface: '#F7F6FB',
  white: '#FFFFFF',
  success700: '#17784D',
  success50: '#E7F4EC',
  warning700: '#975A16',
  warning50: '#FBF1E2',
  danger700: '#B33A32',
  danger50: '#FCEBEA',
  // From the login-workflow handoff (not in the brand kit json): banner tagline
  // ink and the grey of a link that is waiting on a timer.
  bannerInk: '#2E2A4F',
  waiting: '#8A879A',
  // From the 2026-12-22 colour mockup (not in the brand kit json): the light
  // fills of the two-tone status icons, one per accent.
  warning200: '#FBD9A5',
  danger200: '#F6BDB8',
  success200: '#B4DFC6',
  apricot200: '#FBCBA8',
} as const;

export const brandFontFamily = '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif';

export const brandType = {
  h1: { fontSize: '32px', lineHeight: 1.2, fontWeight: 700, letterSpacing: '-0.01em' },
  h2: { fontSize: '24px', lineHeight: 1.25, fontWeight: 600, letterSpacing: '-0.005em' },
  h3: { fontSize: '18px', lineHeight: 1.35, fontWeight: 600 },
  body: { fontSize: '16px', lineHeight: 1.5, fontWeight: 400 },
  bodySm: { fontSize: '14px', lineHeight: 1.45, fontWeight: 400 },
  label: { fontSize: '14px', lineHeight: 1.4, fontWeight: 500 },
  caption: { fontSize: '12px', lineHeight: 1.4, fontWeight: 500 },
} as const;

export const brandSpacing = {
  space1: '4px',
  space2: '8px',
  space3: '12px',
  space4: '16px',
  space5: '20px',
  space6: '24px',
  space7: '32px',
  space8: '48px',
  space9: '64px',
} as const;

export const brandRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const brandShadow = {
  card: '0 1px 2px rgba(30,27,46,0.06), 0 12px 32px rgba(30,27,46,0.06)',
  focus: `0 0 0 3px ${brandColors.iris200}`,
  // Open dropdown list (Find product, Discount Authorized by).
  popover: '0 12px 32px rgba(74,63,192,.16)',
  // Selected segment of a segmented control (login-workflow handoff).
  segment: '0 1px 3px rgba(30,27,46,.12)',
  // Main page actions (New Sale, Receive Stock) from the 2026-12-22 mockup.
  mainAction: {
    rest: '0 1px 2px rgba(30,27,46,.16), 0 6px 16px rgba(74,63,192,.22)',
    hover: '0 2px 4px rgba(30,27,46,.18), 0 10px 22px rgba(74,63,192,.3)',
    active: '0 1px 2px rgba(30,27,46,.2)',
  },
} as const;

// App shell side rail widths.
export const brandRail = {
  collapsed: '72px',
  expanded: '12.5rem',
} as const;
