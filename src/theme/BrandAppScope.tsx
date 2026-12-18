import './fonts';
import React from 'react';
import { Box } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import brandAppTheme from './brandAppTheme';
import { brandColors, brandFontFamily } from './brandTokens';

// Puts one in-app page on the Elemed brand: the app-sized brand theme plus the
// brand font and ink text for anything not drawn by an MUI component. Pages
// outside the scope keep the root theme untouched.
const BrandAppScope: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider theme={brandAppTheme}>
    <Box sx={{ fontFamily: brandFontFamily, color: brandColors.ink }}>{children}</Box>
  </ThemeProvider>
);

export default BrandAppScope;
