import React, { useEffect, useState } from 'react';
import { Link } from '@mui/material';
import { LOGIN_CONSTANTS } from '../../../config/constants/loginConstants';
import { OTP_LABELS } from '../../../config/label/otp.labels';
import { brandColors } from '../../../theme/brandTokens';

const WAIT_MS = LOGIN_CONSTANTS.RESEND_SECONDS * 1000;

const formatSeconds = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** "Resend code in 0:24" (disabled, grey) that becomes a "Resend code" link when the timer ends. */
const ResendLink: React.FC<{ label: string; onResend: () => void }> = ({ label, onResend }) => {
  const [until, setUntil] = useState(() => Date.now() + WAIT_MS);
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const waiting = left > 0;

  useEffect(() => {
    if (!waiting) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [waiting]);

  return (
    <Link
      component="button"
      type="button"
      disabled={waiting}
      onClick={() => {
        onResend();
        const t = Date.now();
        setNow(t);
        setUntil(t + WAIT_MS);
      }}
      sx={waiting ? { color: brandColors.waiting, fontWeight: 500, '&:hover': { color: brandColors.waiting } } : undefined}
    >
      {waiting ? OTP_LABELS.resendIn(label, formatSeconds(left)) : label}
    </Link>
  );
};

export default ResendLink;
