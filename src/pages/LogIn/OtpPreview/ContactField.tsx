import React from 'react';
import AuthField from '../shared/AuthField';
import { OTP_LABELS } from '../../../config/label/otp.labels';
import { isValidEmail, isValidMobile } from '../../../config/helpers/loginHandlers';

export type ContactVia = 'mobile' | 'email';

export const VIA_OPTIONS = [
  { value: 'mobile', label: OTP_LABELS.VIA_MOBILE },
  { value: 'email', label: OTP_LABELS.VIA_EMAIL },
] as const;

/** Field-level error for a typed mobile number / email, or '' when it is usable. */
export const contactError = (via: ContactVia, value: string): string => {
  if (via === 'mobile') return isValidMobile(value) ? '' : OTP_LABELS.MOBILE_INVALID;
  return isValidEmail(value) ? '' : OTP_LABELS.EMAIL_INVALID;
};

interface ContactFieldProps {
  via: ContactVia;
  value: string;
  error: string;
  onChange: (value: string) => void;
}

/** "Mobile number" or "Email" input for the preview-only code / SMS-link screens. */
const ContactField: React.FC<ContactFieldProps> = ({ via, value, error, onChange }) => (
  <AuthField
    id={`contact-${via}`}
    label={via === 'mobile' ? OTP_LABELS.VIA_MOBILE : OTP_LABELS.VIA_EMAIL}
    placeholder={via === 'mobile' ? OTP_LABELS.MOBILE_PLACEHOLDER : OTP_LABELS.EMAIL_PLACEHOLDER}
    type={via === 'mobile' ? 'tel' : 'email'}
    inputMode={via === 'mobile' ? 'numeric' : 'email'}
    autoComplete={via === 'mobile' ? 'tel-national' : 'email'}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    error={!!error}
    helperText={error || undefined}
  />
);

export default ContactField;
