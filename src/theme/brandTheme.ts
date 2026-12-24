import { alpha, createTheme, ThemeOptions } from '@mui/material/styles';
import { brandColors as c, brandFontFamily, brandRadius, brandShadow, brandSpacing, brandType } from './brandTokens';

// Keyboard focus for buttons/links: a 2px iris-700 outline (7.6:1),
// not the iris-200 glow, which is too faint (~1.5:1) to rely on alone.
export const focusOutline = { outline: `2px solid ${c.iris700}`, outlineOffset: '2px', boxShadow: 'none' };

// Brand primary colours for a StandardButton OUTSIDE BrandAppScope: colour only,
// so the button keeps its own size and font. The keys replace the legacy
// variant's purple rest / focus / active / disabled states.
export const brandPrimaryColours = {
  backgroundColor: c.iris300,
  color: c.ink,
  '&:hover': { backgroundColor: c.iris400, color: c.ink, boxShadow: 'none' },
  '&:focus': { boxShadow: 'none' },
  '&:active': { backgroundColor: c.iris400, color: c.ink, boxShadow: 'none' },
  '&:disabled': { backgroundColor: c.iris100, color: c.slate },
  '&.Mui-focusVisible': focusOutline,
};

// Palette and type shared by the auth theme and the app-sized theme (brandAppTheme).
export const brandPalette: ThemeOptions['palette'] = {
  primary: { main: c.iris300, dark: c.iris400, light: c.iris200, contrastText: c.ink },
  secondary: { main: c.iris700, contrastText: c.white },
  text: { primary: c.ink, secondary: c.slate },
  divider: c.line,
  background: { default: c.white, paper: c.white },
  error: { main: c.danger700, contrastText: c.white },
  success: { main: c.success700, contrastText: c.white },
  warning: { main: c.warning700, contrastText: c.white },
};

export const brandTypography: ThemeOptions['typography'] = {
  fontFamily: brandFontFamily,
  h1: brandType.h1,
  h2: brandType.h2,
  h3: brandType.h3,
  body1: brandType.body,
  body2: brandType.bodySm,
  caption: brandType.caption,
  button: { fontWeight: 600, textTransform: 'none' },
};

// Elemed brand theme. Applied ONLY to the auth routes (nested ThemeProvider in
// AuthLayout). In-app brand pages use brandAppTheme; the rest of the app
// still uses components/Theme/Theme.tsx.
// Sizes follow the login-workflow handoff: 52px controls, 17px input text,
// 15px labels and links.
const brandTheme = createTheme({
  palette: brandPalette,
  typography: brandTypography,
  shape: { borderRadius: brandRadius.md },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: {
          minHeight: 52,
          padding: '0 20px',
          borderRadius: brandRadius.md,
          fontSize: '16px',
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: 'none',
          '&.Mui-focusVisible': focusOutline,
        },
        containedPrimary: {
          backgroundColor: c.iris300,
          color: c.ink,
          '&:hover, &:active': { backgroundColor: c.iris400, boxShadow: 'none' },
          '&.Mui-disabled': { backgroundColor: c.iris300, color: c.ink, opacity: 0.5 },
        },
        outlined: {
          backgroundColor: c.white,
          color: c.ink,
          borderColor: c.line,
          '&:hover': { backgroundColor: c.iris50, borderColor: c.line },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: c.white,
          borderRadius: brandRadius.md,
          color: c.ink,
          fontSize: '17px',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: c.line, borderWidth: 1 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(c.slate, 0.45) },
          '&.Mui-focused': { boxShadow: brandShadow.focus },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: c.iris700, borderWidth: 1 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: c.danger700 },
          '&.Mui-error.Mui-focused': { boxShadow: `0 0 0 3px ${alpha(c.danger700, 0.18)}` },
        },
        adornedEnd: { paddingRight: '6px' },
        input: {
          boxSizing: 'border-box',
          height: '52px',
          padding: '0 16px',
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
          display: 'block',
          fontSize: '15px',
          lineHeight: 'normal',
          fontWeight: 500,
          color: c.ink,
          marginBottom: brandSpacing.space2,
          '&.Mui-focused, &.Mui-error': { color: c.ink },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          ...brandType.bodySm,
          fontWeight: 500,
          margin: `${brandSpacing.space2} 0 0`,
          color: c.slate,
          '&.Mui-error': { color: c.danger700 },
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: 'none' },
      styleOverrides: {
        root: {
          display: 'inline-flex',
          alignItems: 'center',
          alignSelf: 'flex-start',
          minHeight: 32,
          fontFamily: brandFontFamily,
          fontSize: '15px',
          fontWeight: 600,
          color: c.iris700,
          borderRadius: brandRadius.sm / 2,
          '&:hover': { color: c.ink },
          '&:focus-visible, &.Mui-focusVisible': focusOutline,
          '&:disabled': { cursor: 'default' },
        },
      },
    },
  },
});

export default brandTheme;
