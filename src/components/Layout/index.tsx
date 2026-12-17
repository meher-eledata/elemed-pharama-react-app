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
import { brandColors, brandFontFamily } from '../../theme/brandTokens';
import { AUTH_LABELS } from '../../config/label/auth.labels';
import { IDLE_LOGOUT_ENABLED } from '../../config/constants/authFeatures';
import iconTile from '../../assets/brand/elemed-icon-tile-iris700.svg';
import wordmark from '../../assets/brand/elemed-wordmark-ink.svg';

// Centred form column: 440px of content plus side padding for narrow windows.
const column = { width: '100%', maxWidth: 480, mx: 'auto', px: '20px', boxSizing: 'border-box' } as const;

const AuthBanner: React.FC = () => (
  <Box
    sx={{
      position: 'relative',
      overflow: 'hidden',
      background: `linear-gradient(120deg, ${brandColors.iris300} 0%, ${brandColors.iris200} 100%)`,
      borderBottom: `1px solid ${brandColors.iris400}`,
      p: '40px 56px 36px',
    }}
  >
    <Box
      component="svg"
      viewBox="0 0 400 200"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      focusable="false"
      sx={{ position: 'absolute', right: 0, top: 0, height: '100%', width: '60%' }}
    >
      <path d="M420 -40 C 300 10, 250 110, 330 240" fill="none" stroke={brandColors.white} strokeWidth="46" strokeLinecap="round" opacity=".35" />
      <circle cx="300" cy="62" r="9" fill={brandColors.apricot400} />
    </Box>
    <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Box component="img" src={iconTile} alt="" sx={{ width: 56, height: 56, flex: 'none' }} />
        <Box component="img" src={wordmark} alt={AUTH_LABELS.WORDMARK_ALT} sx={{ height: 60, display: 'block' }} />
      </Box>
      <Box component="p" sx={{ m: 0, fontSize: '18px', lineHeight: 1.35, fontWeight: 500, color: brandColors.bannerInk, letterSpacing: '.005em' }}>
        {AUTH_LABELS.TAGLINE}
      </Box>
    </Box>
  </Box>
);

const AuthFooter: React.FC = () => (
  <Box component="footer" sx={{ ...column, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'text.secondary' }}>
    <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: brandColors.apricot400, flex: 'none' }} />
    {IDLE_LOGOUT_ENABLED ? `${AUTH_LABELS.FOOTER_PRIVACY} ${AUTH_LABELS.FOOTER_IDLE}` : AUTH_LABELS.FOOTER_PRIVACY}
  </Box>
);

// Brand theme is scoped to the auth routes only; the app shell keeps the root theme.
export const AuthLayout: React.FC = () => (
  <ThemeProvider theme={brandTheme}>
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.paper', color: 'text.primary', fontFamily: brandFontFamily, lineHeight: 'normal' }}>
      {/* 43% beside the 57% art panel (100% when it hides); the floor keeps the 480px form column whole. */}
      <Box
        component="section"
        sx={{ flex: '1 1 43%', minWidth: { xs: 0, md: 480 }, display: 'flex', flexDirection: 'column', pb: '40px' }}
      >
        <AuthBanner />
        <Box
          component="main"
          sx={{ ...column, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '22px', my: '32px' }}
        >
          <Outlet />
        </Box>
        <AuthFooter />
      </Box>
      <LoginRight />
    </Box>
  </ThemeProvider>
);
