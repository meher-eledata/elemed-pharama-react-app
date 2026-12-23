import React from 'react';
import { Box } from '@mui/material';
import { brandColors as c } from '../../../theme/brandTokens';

// Two-tone line icons from the 2026-12-22 mockup: a stroke plus a light fill on
// the shapes marked with TONE_FILL. Shapes that are always white (a wheel, a
// clip) set their own fill. A tone without a fill (ink, slate) draws the
// outline only, e.g. a rail item at rest; the same icon in `iris` is the
// current page.
export type IconTone = 'iris' | 'warning' | 'danger' | 'success' | 'apricot' | 'ink' | 'slate' | 'onMain';

export const ICON_TONES: Record<IconTone, { stroke: string; fill: string }> = {
  iris: { stroke: c.iris700, fill: c.iris300 },
  warning: { stroke: c.warning700, fill: c.warning200 },
  danger: { stroke: c.danger700, fill: c.danger200 },
  success: { stroke: c.success700, fill: c.success200 },
  apricot: { stroke: c.apricot700, fill: c.apricot200 },
  ink: { stroke: c.ink, fill: 'none' },
  slate: { stroke: c.slate, fill: 'none' },
  // Ink outline on a white fill, for icons on an iris-300 main action.
  onMain: { stroke: c.ink, fill: c.white },
};

export const TONE_FILL = 'brand-icon-fill';

export interface BrandIconProps {
  size?: number;
  strokeWidth?: number;
  tone?: IconTone;
}

const TwoToneIcon: React.FC<BrandIconProps & { children: React.ReactNode }> = ({
  size = 24,
  strokeWidth = 1.7,
  tone = 'ink',
  children,
}) => (
  <Box
    component="svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={ICON_TONES[tone].stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    sx={{ display: 'block', flex: '0 0 auto', [`& .${TONE_FILL}`]: { fill: ICON_TONES[tone].fill } }}
  >
    {children}
  </Box>
);

export default TwoToneIcon;
