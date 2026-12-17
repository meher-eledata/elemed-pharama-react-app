import React, { useState } from 'react';
import { Box, Button, Link } from '@mui/material';
import AuthHeading from '../shared/AuthHeading';
import AuthMessage from '../shared/AuthMessage';
import SegmentedControl from '../shared/SegmentedControl';
import LegalNotice from '../shared/LegalNotice';
import ContactField, { ContactVia, contactError, VIA_OPTIONS } from './ContactField';
import CodeEntry from './CodeEntry';
import { OTP_LABELS } from '../../../config/label/otp.labels';
import { maskEmail, maskMobile } from '../../../config/helpers/loginHandlers';

/** B1 / B1-E / B2 / B2-E: log in with a code. Preview only; never sends anything or logs in. */
const OtpLogin: React.FC<{ onPasswordLogin: () => void }> = ({ onPasswordLogin }) => {
  const [via, setVia] = useState<ContactVia>('mobile');
  const [values, setValues] = useState<Record<ContactVia, string>>({ mobile: '', email: '' });
  const [error, setError] = useState('');
  const [entering, setEntering] = useState(false);

  if (entering) {
    return (
      <CodeEntry
        target={via === 'mobile' ? maskMobile(values.mobile) : maskEmail(values.email)}
        verifyLabel={OTP_LABELS.VERIFY_LOGIN}
        changeLabel={via === 'mobile' ? OTP_LABELS.CHANGE_NUMBER : OTP_LABELS.CHANGE_EMAIL}
        onChangeTarget={() => setEntering(false)}
      />
    );
  }

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const err = contactError(via, values[via]);
    setError(err);
    if (!err) setEntering(true);
  };

  return (
    <>
      <AuthMessage tone="info">{OTP_LABELS.PREVIEW_CODES}</AuthMessage>
      <Box component="form" noValidate onSubmit={send} sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <AuthHeading title={OTP_LABELS.LOGIN_TITLE} lead={OTP_LABELS.LOGIN_LEAD} focus />
        <SegmentedControl
          label={OTP_LABELS.SEND_TO}
          value={via}
          options={VIA_OPTIONS}
          onChange={(v) => {
            setVia(v);
            setError('');
          }}
        />
        <ContactField via={via} value={values[via]} error={error} onChange={(v) => setValues((s) => ({ ...s, [via]: v }))} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Button type="submit" variant="contained" fullWidth>
            {OTP_LABELS.SEND_CODE}
          </Button>
          <LegalNotice action={OTP_LABELS.SEND_CODE} />
        </Box>
        <Link component="button" type="button" onClick={onPasswordLogin}>
          {OTP_LABELS.PASSWORD_INSTEAD}
        </Link>
      </Box>
    </>
  );
};

export default OtpLogin;
