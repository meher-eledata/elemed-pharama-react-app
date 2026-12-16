import './styles.scss';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';

import React from 'react';
import { Box } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { Outlet } from 'react-router-dom';
import LoginRight from '../../pages/LogIn/LogInRight/LogInRight';
import brandTheme from '../../theme/brandTheme';
import { brandFontFamily, brandRadius, brandShadow, brandSpacing } from '../../theme/brandTokens';
import wordmark from '../../assets/brand/elemed-wordmark-ink.svg';

// One card height on md+ for every auth route and state, so the layout and the
// art panel stay put; it only grows if a form genuinely needs more room.
const AUTH_CARD_MIN_HEIGHT = 680;

// Brand theme is scoped to the auth routes only; the app shell keeps the root theme.
export const AuthLayout: React.FC = () => (
  <ThemeProvider theme={brandTheme}>
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 0, md: brandSpacing.space6 },
        bgcolor: 'background.default',
        color: 'text.primary',
        fontFamily: brandFontFamily,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: { md: 1040 },
          minHeight: { xs: '100vh', md: AUTH_CARD_MIN_HEIGHT },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
          bgcolor: 'background.paper',
          borderRadius: { xs: 0, md: `${brandRadius.xl}px` },
          boxShadow: { xs: 'none', md: brandShadow.card },
          overflow: 'hidden',
        }}
      >
        <Box
          component="main"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: { md: 'center' },
            p: 'clamp(28px, 5vw, 56px)',
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 440, mx: 'auto' }}>
            <Box
              component="img"
              src={wordmark}
              alt="Elemed"
              sx={{ display: 'block', width: 150, minWidth: 80, height: 'auto' }}
            />
            <Outlet />
          </Box>
        </Box>
        <LoginRight />
      </Box>
    </Box>
  </ThemeProvider>
);
