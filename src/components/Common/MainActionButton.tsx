import React from 'react';
import { ButtonBase, ButtonBaseProps } from '@mui/material';
import { brandColors as c, brandFontFamily, brandShadow } from '../../theme/brandTokens';

export interface MainActionButtonProps extends Omit<ButtonBaseProps<'button'>, 'component'> {
  icon?: React.ReactNode;
}

// A page's main action (New Sale, Receive Stock): 52px iris-300 with bold ink
// text and a soft shadow (the 2026-12-22 mockup's `.ma`). A native button, so
// Enter and Space activate it the browser's own way.
const MainActionButton: React.FC<MainActionButtonProps> = ({ icon, children, sx = {}, ...props }) => (
  <ButtonBase
    component="button"
    type="button"
    disableRipple
    sx={{
      minWidth: 202,
      height: 52,
      boxSizing: 'border-box',
      padding: '0 24px',
      borderRadius: '12px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px',
      backgroundColor: c.iris300,
      color: c.ink,
      fontFamily: brandFontFamily,
      fontSize: '17px',
      fontWeight: 700,
      lineHeight: 1.5,
      whiteSpace: 'nowrap',
      boxShadow: brandShadow.mainAction.rest,
      transition: 'background-color .15s, box-shadow .15s, transform .15s',
      '&:hover': {
        backgroundColor: c.iris400,
        transform: 'translateY(-1px)',
        boxShadow: brandShadow.mainAction.hover,
      },
      '&:active': { transform: 'none', boxShadow: brandShadow.mainAction.active },
      '&.Mui-focusVisible': { outline: `3px solid ${c.iris700}`, outlineOffset: '3px' },
      ...sx,
    }}
    {...props}
  >
    {icon}
    {children}
  </ButtonBase>
);

export default MainActionButton;
