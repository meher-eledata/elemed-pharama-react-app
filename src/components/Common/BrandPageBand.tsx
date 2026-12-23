import React from 'react';
import { Box, Typography } from '@mui/material';
import { brandColors as c, brandFontFamily, brandType } from '../../theme/brandTokens';

export interface BrandPageBandProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
}

// The lilac band under the top bar that holds a brand page's title (and
// optional subtitle) and nothing else.
const BrandPageBand: React.FC<BrandPageBandProps> = ({ title, subtitle }) => (
  <Box
    sx={{
      background: `linear-gradient(120deg, ${c.iris100} 0%, ${c.iris50} 100%)`,
      padding: '34px 32px 36px',
      fontFamily: brandFontFamily,
      color: c.ink,
    }}
  >
    <Typography component="h1" sx={{ ...brandType.h1, fontFamily: brandFontFamily, m: 0 }}>
      {title}
    </Typography>
    {subtitle && (
      <Typography sx={{ fontFamily: brandFontFamily, fontSize: '17px', lineHeight: 1.5, m: '6px 0 0' }}>
        {subtitle}
      </Typography>
    )}
  </Box>
);

export default BrandPageBand;
