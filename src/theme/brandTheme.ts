import { alpha, createTheme } from '@mui/material/styles';
import { brandColors as c, brandFontFamily, brandRadius, brandShadow, brandSpacing, brandType } from './brandTokens';

// Keyboard focus for buttons/links/icon buttons: a 2px iris-700 outline (7.6:1),
// not the iris-200 glow, which is too faint (~1.5:1) to rely on alone.
const focusOutline = { outline: `2px solid ${c.iris700}`, outlineOffset: '2px', boxShadow: 'none' };

// Elemed brand theme. Applied ONLY to the auth routes (nested ThemeProvider in
// AuthLayout); the rest of the app still uses components/Theme/Theme.tsx.
const brandTheme = createTheme({
  palette: {
    primary: { main: c.iris300, dark: c.iris400, light: c.iris200, contrastText: c.ink },
    secondary: { main: c.iris700, contrastText: c.white },
    text: { primary: c.ink, secondary: c.slate },
    divider: c.line,
    background: { default: c.surface, paper: c.white },
    error: { main: c.danger700, contrastText: c.white },
    success: { main: c.success700, contrastText: c.white },
    warning: { main: c.warning700, contrastText: c.white },
  },
  typography: {
    fontFamily: brandFontFamily,
    h1: brandType.h1,
    h2: brandType.h2,
    h3: brandType.h3,
    body1: brandType.body,
    body2: brandType.bodySm,
    caption: brandType.caption,
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: brandRadius.md },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: {
          borderRadius: brandRadius.md,
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          '&.Mui-focusVisible': focusOutline,
        },
        containedPrimary: {
          backgroundColor: c.iris300,
          color: c.ink,
          '&:hover, &:active': { backgroundColor: c.iris400, boxShadow: 'none' },
          '&.Mui-disabled': { backgroundColor: c.iris200, color: c.ink },
        },
        sizeLarge: { height: 50, fontSize: '16px' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: c.white,
          borderRadius: brandRadius.md,
          color: c.ink,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: c.line, borderWidth: 1 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(c.slate, 0.45) },
          '&.Mui-focused': { boxShadow: brandShadow.focus },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: c.iris700, borderWidth: 1 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: c.danger700 },
          '&.Mui-error.Mui-focused': { boxShadow: `0 0 0 3px ${alpha(c.danger700, 0.18)}` },
        },
        input: {
          height: '23px',
          padding: '11.5px 14px',
          fontSize: brandType.body.fontSize,
          '&::placeholder': { color: c.slate, opacity: 0.75 },
          '&:-webkit-autofill': {
            WebkitBoxShadow: `0 0 0 100px ${c.white} inset`,
            WebkitTextFillColor: c.ink,
            caretColor: c.ink,
          },
          // Hide browser-native reveal/autofill buttons; password fields have their own toggle.
          '&::-ms-reveal, &::-ms-clear': { display: 'none' },
          '&::-webkit-contacts-auto-fill-button, &::-webkit-credentials-auto-fill-button': {
            display: 'none',
          },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          ...brandType.label,
          display: 'block',
          color: c.slate,
          marginBottom: brandSpacing.space2,
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          ...brandType.bodySm,
          marginLeft: 0,
          marginRight: 0,
          color: c.slate,
          '&.Mui-error': { color: c.danger700 },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: c.slate,
          '&:hover, &.Mui-focusVisible': { color: c.ink },
          '&.Mui-focusVisible': focusOutline,
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: 'hover' },
      styleOverrides: {
        root: {
          ...brandType.bodySm,
          fontWeight: 500,
          color: c.iris700,
          borderRadius: brandRadius.sm / 2,
          '&:focus-visible, &.Mui-focusVisible': focusOutline,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        standardSuccess: {
          backgroundColor: c.success50,
          color: c.success700,
          '& .MuiAlert-icon': { color: c.success700 },
        },
        standardError: {
          backgroundColor: c.danger50,
          color: c.danger700,
          '& .MuiAlert-icon': { color: c.danger700 },
        },
      },
    },
  },
});

export default brandTheme;
