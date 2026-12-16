import React from 'react';
import { Box, Typography } from '@mui/material';
import { brandColors } from '../../../theme/brandTokens';
import { LOGIN_LABELS } from '../../../config/label/loginLabels';

interface LoginRightProps {
  className?: string;
}

// Decorative arcs (brand mockup art). The viewBox is shifted 30 units left and
// cropped to 480 tall, and anchored top-left (xMinYMin slice), so the lower
// swoop always runs off the panel edge and never under the bottom-left tagline.
// Measured in Chrome on every auth route at 900-1920px: >= 36px clear.
const LoginArt: React.FC = () => (
  <Box
    component="svg"
    viewBox="-30 0 400 480"
    preserveAspectRatio="xMinYMin slice"
    aria-hidden="true"
    focusable="false"
    sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
  >
    <path
      d="M-30 150 C 130 120, 290 200, 320 360 S 270 600, 170 610"
      fill="none"
      stroke={brandColors.iris200}
      strokeWidth="70"
      strokeLinecap="round"
      opacity=".6"
    />
    <path
      d="M140 -40 C 290 20, 440 60, 440 240"
      fill="none"
      stroke={brandColors.iris100}
      strokeWidth="50"
      strokeLinecap="round"
    />
    <circle cx="260" cy="150" r="16" fill={brandColors.apricot400} />
  </Box>
);

const LoginRight: React.FC<LoginRightProps> = ({ className }) => (
  <Box
    className={className}
    component="aside"
    sx={{
      display: { xs: 'none', md: 'flex' },
      position: 'relative',
      alignItems: 'flex-end',
      minHeight: 560,
      p: '40px',
      bgcolor: brandColors.iris50,
      overflow: 'hidden',
    }}
  >
    <LoginArt />
    <Box sx={{ position: 'relative', maxWidth: '16rem' }}>
      <Typography
        component="p"
        sx={{ fontSize: '26px', lineHeight: 1.25, fontWeight: 500, color: 'text.primary' }}
      >
        {LOGIN_LABELS.ART_TAGLINE}
      </Typography>
      <Typography variant="body2" sx={{ mt: '10px', color: 'text.secondary' }}>
        {LOGIN_LABELS.ART_SUBLINE}
      </Typography>
    </Box>
  </Box>
);

export default LoginRight;
