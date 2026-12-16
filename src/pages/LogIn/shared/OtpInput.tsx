import React, { useRef } from 'react';
import { Box } from '@mui/material';
import { brandColors, brandShadow } from '../../../theme/brandTokens';
import { LOGIN_CONSTANTS } from '../../../config/constants/loginConstants';
import { OTP_LABELS } from '../../../config/label/otp.labels';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
}

const LENGTH = LOGIN_CONSTANTS.OTP_LENGTH;

/**
 * Six one-digit boxes. Typing a digit moves to the next box, Backspace on an empty
 * box clears the previous one, arrows move between boxes, and pasting a code fills
 * the boxes from the one pasted into (or from the first empty one).
 */
const OtpInput: React.FC<OtpInputProps> = ({ value, onChange }) => {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? '');

  const focus = (i: number) => refs.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();

  // The code is one contiguous string (like a text field): typing into an empty box
  // past the end appends, so digits never land in a hidden gap.
  const fill = (box: number, typed: string) => {
    const incoming = typed.replace(/\D/g, '');
    if (!incoming) return;
    const start = Math.min(box, value.length);
    const next = [...digits];
    incoming
      .slice(0, LENGTH - start)
      .split('')
      .forEach((d, k) => {
        next[start + k] = d;
      });
    onChange(next.join(''));
    focus(start + incoming.length);
  };

  const clear = (i: number) => {
    const next = [...digits];
    next[i] = '';
    onChange(next.join(''));
  };

  const onKeyDown = (i: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      clear(i - 1);
      focus(i - 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  return (
    <Box
      role="group"
      aria-label={OTP_LABELS.CODE_GROUP}
      sx={{ display: 'grid', gridTemplateColumns: `repeat(${LENGTH}, minmax(0, 1fr))`, gap: '8px', maxWidth: 340 }}
    >
      {digits.map((d, i) => (
        <Box
          component="input"
          key={i}
          ref={(el: HTMLInputElement | null) => {
            refs.current[i] = el;
          }}
          aria-label={OTP_LABELS.digit(i + 1)}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={LENGTH}
          value={d}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const v = e.target.value;
            if (v === '') clear(i);
            // Typing over a filled box gives "old+new" (or "new+old"): keep the new digit.
            else fill(i, v.length === 2 && d ? v.replace(d, '') || d : v);
          }}
          onPaste={(e: React.ClipboardEvent<HTMLInputElement>) => {
            e.preventDefault();
            fill(i, e.clipboardData.getData('text'));
          }}
          onKeyDown={onKeyDown(i)}
          onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.target.select()}
          sx={{
            width: 48,
            height: 58,
            minWidth: 0,
            boxSizing: 'border-box',
            textAlign: 'center',
            font: 'inherit',
            fontSize: '24px',
            fontWeight: 700,
            color: brandColors.ink,
            bgcolor: brandColors.white,
            border: `1px solid ${brandColors.line}`,
            borderRadius: '12px',
            outline: 'none',
            '&:focus': { borderColor: brandColors.iris700, boxShadow: brandShadow.focus },
          }}
        />
      ))}
    </Box>
  );
};

export default OtpInput;
