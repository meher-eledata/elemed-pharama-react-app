import { createTheme, useTheme } from '@mui/material/styles';
import { brandPalette, brandTypography, focusOutline } from './brandTheme';
import { brandColors as c, brandFontFamily, brandRadius, brandShadow } from './brandTokens';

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
    // palette.primary is iris-300, too faint (~1.9:1) for a control's state on
    // white, so checked boxes, focus, spinners and labels use iris-700.
    // No ripple (MUI's grey focus halo); keyboard focus gets the iris-700 ring.
    MuiCheckbox: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: c.iris700 },
          '&.Mui-focusVisible': { ...focusOutline, borderRadius: brandRadius.sm / 2 },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: brandRadius.md,
          backgroundColor: c.white,
          color: c.ink,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: c.iris200 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: c.iris400 },
          '&.Mui-focused': { boxShadow: brandShadow.focus },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: c.iris700, borderWidth: 1 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: c.danger700 },
        },
        // 48px fields (23px line + 2 x 12.5px). Only the vertical padding
        // changes, so adornments keep their own horizontal padding; small and
        // multiline inputs keep MUI's sizes.
        input: { paddingTop: '12.5px', paddingBottom: '12.5px' },
        inputSizeSmall: { paddingTop: '8.5px', paddingBottom: '8.5px' },
        inputMultiline: { padding: 0 },
      },
    },
    MuiFormLabel: {
      styleOverrides: { root: { '&.Mui-focused': { color: c.iris700 } } },
    },
    MuiCircularProgress: {
      styleOverrides: { colorPrimary: { color: c.iris700 } },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '&:hover, &.Mui-focusVisible': { backgroundColor: c.iris50 },
          '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': { backgroundColor: c.iris100 },
        },
      },
    },
  },
});

/** True inside BrandAppScope (and nowhere else): shared components use their brand styles. */
export const useBrandUi = (): boolean => useTheme().elemed?.brand === true;

export default brandAppTheme;
