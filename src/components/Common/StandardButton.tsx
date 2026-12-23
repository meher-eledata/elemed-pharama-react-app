import React from 'react';
import { Button, ButtonProps } from '@mui/material';
import { useBrandUi } from '../../theme/brandAppTheme';
import { focusOutline } from '../../theme/brandTheme';
import { brandColors as c, brandFontFamily } from '../../theme/brandTokens';

export interface StandardButtonProps extends Omit<ButtonProps, 'size' | 'variant'> {
  size?: 'small' | 'medium' | 'large';
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
}

const STANDARD_BUTTON_SIZES = {
  small: {
    height: '32px',
    padding: '6px 16px',
    fontSize: '14px',
    minWidth: '80px',
  },
  medium: {
    height: '40px',
    padding: '10px 20px',
    fontSize: '14px',
    minWidth: '100px',
  },
  large: {
    height: '48px',
    padding: '12px 24px',
    fontSize: '16px',
    minWidth: '120px',
  },
};

const STANDARD_BUTTON_VARIANTS = {
  primary: {
    backgroundColor: '#5C17E5',
    color: '#FFFFFF',
    border: 'none',
    '&:hover': {
      backgroundColor: '#5C17E5',
      boxShadow: 'none',
    },
    '&:focus': {
      backgroundColor: '#5C17E5',
      boxShadow: 'none',
    },
    '&:active': {
      backgroundColor: '#5C17E5',
      boxShadow: 'none',
    },
    '&:disabled': {
      backgroundColor: '#D1D5DB',
      color: '#9CA3AF',
    },
  },
  secondary: {
    backgroundColor: '#FFFFFF',
    color: '#525E6F',
    border: '1px solid #D7DFEA',
    boxShadow: 'none',
    outline: 'none',
    '&:hover': {
      backgroundColor: '#FFFFFF',
      borderColor: '#D7DFEA',
      boxShadow: 'none',
      outline: 'none',
    },
    '&:focus': {
      backgroundColor: '#FFFFFF',
      borderColor: '#D7DFEA',
      boxShadow: 'none',
      outline: 'none',
    },
    '&:active': {
      backgroundColor: '#FFFFFF',
      borderColor: '#D7DFEA',
      boxShadow: 'none',
      outline: 'none',
    },
    '&:disabled': {
      backgroundColor: '#F8F9FA',
      color: '#9CA3AF',
      borderColor: '#D1D5DB',
    },
  },
  outline: {
    backgroundColor: 'transparent',
    color: '#5C17E5',
    border: '1px solid #5C17E5',
    '&:hover': {
      backgroundColor: 'transparent',
      borderColor: '#5C17E5',
    },
    '&:focus': {
      backgroundColor: 'transparent',
      borderColor: '#5C17E5',
    },
    '&:active': {
      backgroundColor: 'transparent',
      borderColor: '#5C17E5',
    },
    '&:disabled': {
      backgroundColor: 'transparent',
      color: '#9CA3AF',
      borderColor: '#D1D5DB',
    },
  },
  text: {
    backgroundColor: 'transparent',
    color: '#374151',
    border: 'none',
    '&:hover': {
      backgroundColor: 'transparent',
    },
    '&:focus': {
      backgroundColor: 'transparent',
    },
    '&:active': {
      backgroundColor: 'transparent',
    },
    '&:disabled': {
      backgroundColor: 'transparent',
      color: '#9CA3AF',
    },
  },
};

// Elemed brand styles, used only inside BrandAppScope (useBrandUi): 48px large
// controls sized to their label, iris-300 primary with ink text, iris-100
// secondary with iris-700 text and a visible iris-700 keyboard focus outline.
// minHeight matches each height so the brand theme's 44px MuiButton floor
// doesn't stretch small/medium.
const BRAND_BUTTON_SIZES = {
  small: { ...STANDARD_BUTTON_SIZES.small, minHeight: '32px', fontSize: '14px' },
  medium: { ...STANDARD_BUTTON_SIZES.medium, minHeight: '40px', fontSize: '15px' },
  large: { ...STANDARD_BUTTON_SIZES.large, height: '48px', minHeight: '48px', minWidth: 0, padding: '0 20px', fontSize: '16px' },
};

const BRAND_DISABLED = { '&:disabled': { opacity: 0.5 } };

const BRAND_BUTTON_VARIANTS = {
  primary: {
    backgroundColor: c.iris300,
    color: c.ink,
    border: 'none',
    '& .MuiButton-startIcon, & .MuiButton-endIcon': { color: c.iris700 },
    '&:hover, &:active': { backgroundColor: c.iris400 },
    '&:disabled': { backgroundColor: c.iris300, color: c.ink, opacity: 0.5 },
  },
  secondary: {
    backgroundColor: c.iris100,
    color: c.iris700,
    border: 'none',
    '&:hover, &:active': { backgroundColor: c.iris200 },
    '&:disabled': { backgroundColor: c.iris100, color: c.iris700, opacity: 0.5 },
  },
  outline: {
    backgroundColor: c.white,
    color: c.ink,
    border: `1px solid ${c.line}`,
    '&:hover, &:active': { backgroundColor: c.iris50, borderColor: c.line },
    ...BRAND_DISABLED,
  },
  text: {
    backgroundColor: 'transparent',
    color: c.iris700,
    border: 'none',
    '&:hover, &:active': { backgroundColor: c.iris50 },
    ...BRAND_DISABLED,
  },
};

const StandardButton: React.FC<StandardButtonProps> = ({
  size = 'medium',
  variant = 'primary',
  children,
  sx = {},
  ...props
}) => {
  const brand = useBrandUi();
  const sizeStyles = (brand ? BRAND_BUTTON_SIZES : STANDARD_BUTTON_SIZES)[size];
  const variantStyles = STANDARD_BUTTON_VARIANTS[variant];

  return (
    <Button
      variant="contained"
      disableElevation
      disableRipple
      sx={{
        ...sizeStyles,
        ...(brand ? BRAND_BUTTON_VARIANTS[variant] : variantStyles),
        fontFamily: brand ? brandFontFamily : "'Lexend', sans-serif",
        fontWeight: brand ? 600 : 500,
        textTransform: 'none',
        borderRadius: '12px',
        boxShadow: 'none',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        lineHeight: 1.5,
        '&.Mui-focusVisible': brand ? focusOutline : { ...variantStyles['&:focus'] },
        ...sx,
      }}
      {...props}
    >
      {children}
    </Button>
  );
};

export default StandardButton;
