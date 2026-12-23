import { brandColors, brandFontFamily } from '../../theme/brandTokens';

export const ADMIN_CONSTANTS = {
  ROUTE_BASE: '/admin',
} as const;

export type AdminConstants = typeof ADMIN_CONSTANTS;

// Admin home tiles (Elemed brand, 2026-12-22 mockup): flat white cards with a
// 46px two-tone icon, title, description and the action at the bottom.
export const ADMIN_DASHBOARD_BRAND = {
  GRID: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
    gap: '16px',
  },
  CARD: {
    backgroundColor: brandColors.white,
    border: `1px solid ${brandColors.line}`,
    borderRadius: '16px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '8px',
  },
  ICON_SIZE: 46,
  ICON_STROKE: 1.4,
  // 14px top = the mockup's 8px plus the line-box gap under its inline icon.
  TITLE: { fontFamily: brandFontFamily, fontSize: '20px', lineHeight: 1.35, fontWeight: 600, color: brandColors.ink, m: '14px 0 0' },
  DESC: { fontFamily: brandFontFamily, fontSize: '16px', lineHeight: 1.5, color: brandColors.slate, m: '0 0 12px' },
} as const;
