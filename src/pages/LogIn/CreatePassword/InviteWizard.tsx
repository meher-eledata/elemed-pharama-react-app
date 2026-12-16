import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCreatePasswordMutation } from '../../../redux/slices/authSlice';
import { CREATE_PASSWORD_LABELS as L } from '../../../config/label/createPassword.labels';
import { OTP_LABELS } from '../../../config/label/otp.labels';
import { isOtpPreview } from '../../../config/constants/authFeatures';
import { getSaveError, isInvalidTokenError, isPasswordValid } from '../../../config/helpers/passwordHelpers';
import { brandColors } from '../../../theme/brandTokens';
import { focusOutline } from '../../../theme/brandTheme';
import AuthHeading from '../shared/AuthHeading';
import AuthMessage from '../shared/AuthMessage';
import NewPasswordFields from '../shared/NewPasswordFields';
import StatusScreen from '../shared/StatusScreen';
import CodeEntry from '../OtpPreview/CodeEntry';
import successIcon from '../../../assets/brand/icon-success.png';
import expiredIcon from '../../../assets/brand/icon-expired.png';

type Step = 'welcome' | 'verify' | 'password' | 'pledge' | 'ready' | 'expired';

const column = (gap: string) => ({ display: 'flex', flexDirection: 'column', gap }) as const;

/**
 * Invite link (routes create-password / Create-password / accept-invite):
 * D5 welcome -> [D6 verify mobile, preview only] -> D7 password -> D8 pledge -> D9 ready.
 * The password is saved once, on "Finish setup". A missing or rejected token shows D10.
 */
const InviteWizard: React.FC = () => {
  const navigate = useNavigate();
  const token = useSearchParams()[0].get('token');
  const steps: Step[] = isOtpPreview() ? ['welcome', 'verify', 'password', 'pledge'] : ['welcome', 'password', 'pledge'];

  const [step, setStep] = useState<Step>(token ? 'welcome' : 'expired');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  // True once D5 is shown again from D6's "Change number", so focus goes to its heading.
  const [returned, setReturned] = useState(false);
  const [createPassword, { isLoading }] = useCreatePasswordMutation();

  const next = () => setStep(steps[steps.indexOf(step) + 1]);

  const finish = async () => {
    if (!agreed || !token) return;
    setError('');
    try {
      await createPassword({ token, password, type: 'invite' }).unwrap();
      setStep('ready');
    } catch (err) {
      if (isInvalidTokenError(err)) setStep('expired');
      else setError(getSaveError(err, L.FINISH_ERROR));
    }
  };

  if (step === 'ready') {
    return (
      <StatusScreen icon={successIcon} iconSize={64} title={L.READY_TITLE} lead={L.READY_LEAD}>
        <Button variant="contained" onClick={() => navigate('/')}>
          {L.GO_TO_LOGIN}
        </Button>
      </StatusScreen>
    );
  }

  if (step === 'expired') {
    return (
      <StatusScreen icon={expiredIcon} title={L.INVITE_EXPIRED_TITLE} lead={L.INVITE_EXPIRED_LEAD}>
        <Button variant="outlined" onClick={() => navigate('/')}>
          {L.HAVE_ACCOUNT}
        </Button>
      </StatusScreen>
    );
  }

  return (
    <>
      <Box sx={{ fontSize: '14px', fontWeight: 600, color: brandColors.iris700 }}>
        {L.stepText(steps.indexOf(step) + 1, steps.length)}
      </Box>

      {step === 'welcome' && (
        <Box sx={column('20px')}>
          <AuthHeading title={L.WELCOME_TITLE} lead={L.WELCOME_LEAD} focus={returned} />
          <Button variant="contained" fullWidth onClick={next}>
            {steps.includes('verify') ? L.VERIFY_MOBILE : L.CONTINUE}
          </Button>
        </Box>
      )}

      {step === 'verify' && (
        <CodeEntry
          target={OTP_LABELS.YOUR_MOBILE}
          verifyLabel={OTP_LABELS.VERIFY_CONTINUE}
          changeLabel={OTP_LABELS.CHANGE_NUMBER}
          onChangeTarget={() => {
            setStep('welcome');
            setReturned(true);
          }}
          onVerified={next}
        />
      )}

      {step === 'password' && (
        <Box
          component="form"
          noValidate
          onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            if (isPasswordValid(password) && confirm === password) next();
          }}
          sx={column('18px')}
        >
          <AuthHeading title={L.CREATE_TITLE} lead={L.CREATE_LEAD} focus />
          <NewPasswordFields password={password} confirm={confirm} onPassword={setPassword} onConfirm={setConfirm} />
          <Button type="submit" variant="contained" fullWidth disabled={!isPasswordValid(password) || confirm !== password}>
            {L.CONTINUE}
          </Button>
        </Box>
      )}

      {step === 'pledge' && (
        <Box sx={column('20px')}>
          <AuthHeading title={L.PLEDGE_TITLE} lead={L.PLEDGE_LEAD} focus />
          <Box
            component="ul"
            sx={{
              m: 0,
              p: '16px 18px',
              listStyle: 'none',
              bgcolor: brandColors.iris50,
              borderRadius: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '15px',
              lineHeight: 1.5,
            }}
          >
            {L.PLEDGE_POINTS.map((point) => (
              <li key={point}>
                <span aria-hidden="true">• </span>
                {point}
              </li>
            ))}
          </Box>
          <Box component="label" sx={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15px', cursor: 'pointer' }}>
            <Box
              component="input"
              type="checkbox"
              checked={agreed}
              onChange={() => setAgreed((a) => !a)}
              sx={{ width: 24, height: 24, m: 0, flex: 'none', accentColor: brandColors.iris700, '&:focus-visible': focusOutline }}
            />
            {L.PLEDGE_AGREE}
          </Box>
          {error && <AuthMessage tone="danger">{error}</AuthMessage>}
          <Button variant="contained" fullWidth disabled={!agreed || isLoading} onClick={finish}>
            {L.FINISH}
          </Button>
        </Box>
      )}
    </>
  );
};

export default InviteWizard;
