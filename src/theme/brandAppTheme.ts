import { createTheme, useTheme } from '@mui/material/styles';
import { brandPalette, brandTypography, focusOutline } from './brandTheme';
import { brandColors as c, brandFontFamily, brandRadius } from './brandTokens';

declare module '@mui/material/styles' {
  interface Theme {
    elemed?: { brand: boolean };
  }
  interface ThemeOptions {
    elemed?: { brand: boolean };
  }
}

// App-sized Elemed theme for in-app pages that have moved to the brand (see
// BrandAppScope). Same palette and type as the auth theme, but 44px controls,
// plain inline links and flat bordered cards. `elemed.brand` is the marker that
// shared components read through useBrandUi() to switch to their brand styles.
const brandAppTheme = createTheme({
  palette: brandPalette,
  typography: brandTypography,
  shape: { borderRadius: brandRadius.md },
  elemed: { brand: true },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: brandRadius.md,
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: 'none',
          '&.Mui-focusVisible': focusOutline,
        },
        containedPrimary: {
          backgroundColor: c.iris300,
          color: c.ink,
          '&:hover, &:active': { backgroundColor: c.iris400, boxShadow: 'none' },
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: 'none' },
      styleOverrides: {
        root: {
          fontFamily: brandFontFamily,
          fontWeight: 600,
          color: c.iris700,
          borderRadius: brandRadius.sm / 2,
          '&:hover': { color: c.ink },
          '&:focus-visible, &.Mui-focusVisible': focusOutline,
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: `${brandRadius.lg}px`,
          border: `1px solid ${c.line}`,
          boxShadow: 'none',
        },
      },
    },
  },
});

/** True inside BrandAppScope (and nowhere else): shared components use their brand styles. */
export const useBrandUi = (): boolean => useTheme().elemed?.brand === true;

export default brandAppTheme;
