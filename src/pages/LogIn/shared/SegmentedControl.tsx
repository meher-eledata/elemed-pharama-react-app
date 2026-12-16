import React from 'react';
import { Box, ButtonBase } from '@mui/material';
import { brandColors, brandShadow } from '../../../theme/brandTokens';
import { focusOutline } from '../../../theme/brandTheme';

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}

/** Two-way toggle ("Mobile number | Email"); each option is a button with aria-pressed. */
const SegmentedControl = <T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) => (
  <Box
    role="group"
    aria-label={label}
    sx={{
      display: 'grid',
      gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      gap: '6px',
      bgcolor: brandColors.surface,
      border: `1px solid ${brandColors.line}`,
      borderRadius: '14px',
      p: '5px',
    }}
  >
    {options.map((o) => {
      const selected = o.value === value;
      return (
        <ButtonBase
          key={o.value}
          aria-pressed={selected}
          onClick={() => onChange(o.value)}
          disableRipple
          sx={{
            minHeight: 48,
            borderRadius: '10px',
            bgcolor: selected ? brandColors.white : 'transparent',
            color: brandColors.ink,
            font: 'inherit',
            fontSize: '16px',
            fontWeight: selected ? 600 : 500,
            boxShadow: selected ? brandShadow.segment : 'none',
            '&.Mui-focusVisible': focusOutline,
          }}
        >
          {o.label}
        </ButtonBase>
      );
    })}
  </Box>
);

export default SegmentedControl;
