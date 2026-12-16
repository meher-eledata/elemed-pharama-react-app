import React from 'react';
import { Box, Typography } from '@mui/material';
import { brandColors, brandSpacing } from '../../../theme/brandTokens';
import { LOGIN_LABELS } from '../../../config/label/loginLabels';

interface LoginRightProps {
  className?: string;
}

// Decorative arcs (brand mockup art) drawn at a FIXED size (1.3x, the scale at
// the full 1040px card) and pinned top-left, so they look identical on every
// auth route and in every form state; narrower panels just crop the right edge.
// The viewBox starts at x=-30 so the first arc enters from off-panel, and is
// 780px tall so the lower swoop runs off the bottom of any card. Measured in
// Chrome on every auth route at 900-1920px: the tagline stays clear.
const LoginArt: React.FC = () => (
  <Box
    component="svg"
    viewBox="-30 0 400 600"
    preserveAspectRatio="xMinYMin meet"
    aria-hidden="true"
    focusable="false"
    sx={{ position: 'absolute', top: 0, left: 0, width: 520, height: 780 }}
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
      p: brandSpacing.space8,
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
      <Typography variant="body2" sx={{ mt: brandSpacing.space2, color: 'text.secondary' }}>
        {LOGIN_LABELS.ART_SUBLINE}
      </Typography>
    </Box>
  </Box>
);

export default LoginRight;
