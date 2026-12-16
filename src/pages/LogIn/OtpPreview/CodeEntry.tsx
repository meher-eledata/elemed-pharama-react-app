import React, { useState } from 'react';
import { Box, Button, Link } from '@mui/material';
import AuthHeading from '../shared/AuthHeading';
import AuthMessage from '../shared/AuthMessage';
import OtpInput from '../shared/OtpInput';
import ResendLink from '../shared/ResendLink';
import { OTP_LABELS } from '../../../config/label/otp.labels';
import { LOGIN_CONSTANTS } from '../../../config/constants/loginConstants';

interface CodeEntryProps {
  target: string;
  verifyLabel: string;
  changeLabel: string;
  onChangeTarget: () => void;
  /** Invite stub (D6): a full code moves on. Without it (B2) Verify explains code login is not available. */
  onVerified?: () => void;
}

/**
 * Preview-only code screen (A2 layout: B2, D6). No code is ever sent or checked:
 * nothing here calls the API, stores a token or claims a message went out.
 */
const CodeEntry: React.FC<CodeEntryProps> = ({ target, verifyLabel, changeLabel, onChangeTarget, onVerified }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const verify = () => {
    if (onVerified && code.length === LOGIN_CONSTANTS.OTP_LENGTH) return onVerified();
    return setError(onVerified ? OTP_LABELS.CODE_INCOMPLETE : OTP_LABELS.NOT_AVAILABLE);
  };

  return (
    <>
      <AuthMessage tone="info">{OTP_LABELS.PREVIEW_CODES}</AuthMessage>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <AuthHeading title={OTP_LABELS.CODE_TITLE} lead={OTP_LABELS.codeFor(target)} focus />
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            setError('');
          }}
        />
        {error && <AuthMessage tone="danger">{error}</AuthMessage>}
        <Button variant="contained" fullWidth onClick={verify}>
          {verifyLabel}
        </Button>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <Link component="button" type="button" onClick={onChangeTarget}>
            {changeLabel}
          </Link>
          <ResendLink label={OTP_LABELS.RESEND_CODE} onResend={() => setCode('')} />
        </Box>
      </Box>
    </>
  );
};

export default CodeEntry;
