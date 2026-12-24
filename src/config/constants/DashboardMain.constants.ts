import { brandColors, brandFontFamily, brandShadow, brandType } from "../../theme/brandTokens";
import { focusOutline } from "../../theme/brandTheme";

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
  HEADING: { fontFamily: brandFontFamily, ...brandType.h1, color: brandColors.ink },
  SECTION_TITLE: { fontFamily: brandFontFamily, ...brandType.h3, color: brandColors.ink },
  // New Sale and Receive Stock: colour only, the button keeps its size.
  MAIN_ACTION: {
    backgroundColor: brandColors.iris300,
    color: brandColors.ink,
    boxShadow: brandShadow.mainAction,
    '& .MuiButton-startIcon': { color: brandColors.iris700 },
    '&:hover, &:active': { backgroundColor: brandColors.iris400, boxShadow: brandShadow.mainAction },
    // Keyboard focus keeps the lift; the ring is the brand outline.
    '&.Mui-focusVisible': { ...focusOutline, boxShadow: brandShadow.mainAction },
  },
};
