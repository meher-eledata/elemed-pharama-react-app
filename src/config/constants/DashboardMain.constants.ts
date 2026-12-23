import { brandColors, brandFontFamily } from "../../theme/brandTokens";

export const DASHBOARD_MAIN_CONSTANTS = {
  PAGE: {
    MIN_HEIGHT: '100vh',
    PADDING_BOTTOM: '8px',
  },
  HEADER: {
    FONT_FAMILY: "'Lexend', sans-serif",
    FONT_WEIGHT: '600',
    FONT_SIZE_XS: '24px',
    FONT_SIZE_SM: '28px',
    FONT_SIZE_MD: '32px',
    FONT_SIZE_LG: '36px',
    LINE_HEIGHT: 1.2,
  },
  TOOLBAR: {
    GAP: '8px',
    BORDER_RADIUS: '12px',
  },
  BUTTON_PRIMARY: {
    BACKGROUND: '#5C17E5',
    COLOR: '#FFFFFF',
    BORDER_RADIUS: '12px',
  },
  BUTTON_SECONDARY: {
    BACKGROUND: '#ffffff',
    COLOR: '#525E6F',
    BORDER: '2px solid #27313F',
    BORDER_RADIUS: '12px',
    PADDING: '4px 18px',
  },
};

// Elemed brand styles for the dashboard page, used only inside BrandAppScope.
export const DASHBOARD_MAIN_BRAND = {
  ACTIONS: { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '12px' },
  FILTER_ROW: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 24px' },
  SECTION_TITLE: { fontFamily: brandFontFamily, fontSize: '20px', lineHeight: 1.35, fontWeight: 600, color: brandColors.ink, m: 0 },
};
