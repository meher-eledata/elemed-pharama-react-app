import React from 'react';
import { Box } from '@mui/material';
import { brandColors } from '../../../theme/brandTokens';
import { AUTH_LABELS } from '../../../config/label/auth.labels';

const stroke = { stroke: brandColors.iris700, strokeWidth: 2 };

// Feature-card icons from the login-workflow handoff (40x40 grid drawn at 52px).
const FEATURE_ICONS = [
  <>
    <path d="M6 11a3 3 0 0 1 3-3h7l3 3h12a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill={brandColors.iris300} {...stroke} />
    <rect x="11" y="15" width="18" height="12" rx="2.5" fill={brandColors.white} {...stroke} />
    <circle cx="16.5" cy="20" r="2.2" fill={brandColors.iris700} />
    <path d="M13.5 25c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3" stroke={brandColors.iris700} strokeWidth="1.8" />
    <path d="M22 19.5h4M22 23h3" stroke={brandColors.iris700} strokeWidth="1.8" />
  </>,
  <>
    <rect x="5" y="7" width="24" height="16" rx="8" fill={brandColors.iris300} {...stroke} />
    <path d="M12 15l3 3 5-6" {...stroke} />
    <path d="M22 20l11 4.5-4.6 1.6 3.4 5-2.6 1.8-3.4-5-3 3.6z" fill={brandColors.white} {...stroke} />
  </>,
  <>
    <path d="M20 4l13 5v9.5c0 8.6-5.6 14.8-13 17.5C12.6 33.3 7 27.1 7 18.5V9z" fill={brandColors.iris300} {...stroke} />
    <path d="M14 19.5l4.2 4.2 8-8.4" stroke={brandColors.iris700} strokeWidth="2.4" />
  </>,
];

/** Right-hand art panel on every auth screen (hidden below md). */
const LoginRight: React.FC = () => (
  <Box
    component="aside"
    sx={{
      flex: '1 1 57%',
      minWidth: 0,
      minHeight: 640,
      display: { xs: 'none', md: 'flex' },
      flexDirection: 'column',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      bgcolor: brandColors.iris50,
      p: '48px 56px',
    }}
  >
    <Box
      component="svg"
      viewBox="0 0 600 900"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      focusable="false"
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <path
        d="M640 120 C 430 140, 330 300, 380 520 S 560 860, 700 900"
        fill="none"
        stroke={brandColors.iris200}
        strokeWidth="90"
        strokeLinecap="round"
        opacity=".7"
      />
      <path d="M700 -60 C 560 40, 520 150, 600 260" fill="none" stroke={brandColors.iris100} strokeWidth="60" strokeLinecap="round" />
      <circle cx="452" cy="250" r="18" fill={brandColors.apricot400} />
    </Box>
    <Box sx={{ position: 'relative', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: '22px', my: '40px' }}>
      <Box component="h2" sx={{ m: 0, fontSize: '36px', lineHeight: 1.15, fontWeight: 700, letterSpacing: '-.015em', textWrap: 'balance' }}>
        {AUTH_LABELS.ART_TITLE_LINE_1}
        <br />
        <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
          {AUTH_LABELS.ART_TITLE_LINE_2}
        </Box>
      </Box>
      <Box component="p" sx={{ m: 0, fontSize: '18px', lineHeight: 1.55, color: 'text.secondary' }}>
        {AUTH_LABELS.ART_LEAD}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px', mt: '6px' }}>
        {AUTH_LABELS.FEATURES.map((f, i) => (
          <Box
            key={f.title}
            sx={{
              display: 'flex',
              gap: '14px',
              alignItems: 'center',
              bgcolor: brandColors.white,
              border: `1px solid ${brandColors.line}`,
              borderRadius: '16px',
              p: '14px 16px',
            }}
          >
            <Box
              component="svg"
              viewBox="0 0 40 40"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
              sx={{ width: 52, height: 52, flex: 'none' }}
            >
              {FEATURE_ICONS[i]}
            </Box>
            <div>
              <Box sx={{ fontWeight: 600, fontSize: '16px' }}>{f.title}</Box>
              <Box sx={{ fontSize: '15px', color: 'text.secondary' }}>{f.text}</Box>
            </div>
          </Box>
        ))}
      </Box>
    </Box>
  </Box>
);

export default LoginRight;
