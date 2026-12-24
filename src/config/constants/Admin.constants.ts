import { brandColors as c, brandShadow } from '../../theme/brandTokens';

export const ADMIN_CONSTANTS = {
  ROUTE_BASE: '/admin',
  CARDS: {
    RADIUS: '12px',
    BORDER: 'none',
    BG: '#FFFFFF',
    PADDING: '24px',
    GAP: '12px',
    ICON_SIZE: 24,
    TITLE_COLOR: c.ink,
    DESC_COLOR: c.ink,
    SHADOW: brandShadow.card,
    ICON_CIRCLE_SIZE: 48,
    MIN_WIDTH: 280,
    MAX_WIDTH: 400,
    RIGHT_COLUMN_MARGIN_LEFT: '30px',
    },
  // Tile icon circle: a brand tint behind the icon in the matching deep tone.
  ICON_TONES: {
    DASHBOARD: { bg: c.iris100, fg: c.iris700 },
    USER_MGMT: { bg: c.iris100, fg: c.iris700 },
    REPORTS: { bg: c.success50, fg: c.success700 },
    MASTER: { bg: c.iris100, fg: c.iris700 },
    INVENTORY_ADJUSTMENT: { bg: c.warning50, fg: c.warning700 },
    HISTORICAL_DATA: { bg: c.iris100, fg: c.iris700 },
    SUPPLIER_CREDIT: { bg: c.apricot50, fg: c.apricot700 },
    COMPLIANCE: { bg: c.success50, fg: c.success700 },
    AUDIT: { bg: c.iris100, fg: c.iris700 },
    SETTINGS: { bg: c.iris100, fg: c.iris700 },
  },
  GREETING_COLOR: c.ink,
  ACTION_BUTTON: {
    HEIGHT: 40,
    MIN_WIDTH: 180,
    RADIUS: '8px',
    FONT_WEIGHT: 500,
    FONT_SIZE: '14px',
  },
} as const;

export type AdminConstants = typeof ADMIN_CONSTANTS;


