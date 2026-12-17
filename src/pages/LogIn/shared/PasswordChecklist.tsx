import React from 'react';
import { Box } from '@mui/material';
import { brandColors } from '../../../theme/brandTokens';
import { CREATE_PASSWORD_LABELS as L } from '../../../config/label/createPassword.labels';
import { getPasswordChecks, PasswordRule } from '../../../config/helpers/passwordHelpers';

export const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

/** Live rule list under the new-password field; a rule turns green with a tick once met. */
const PasswordChecklist: React.FC<{ password: string }> = ({ password }) => {
  const checks = getPasswordChecks(password);
  return (
    <Box component="ul" aria-label={L.RULES_LABEL} sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {(Object.keys(L.RULES) as PasswordRule[]).map((rule) => {
        const ok = checks[rule];
        return (
          <Box
            component="li"
            key={rule}
            sx={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', color: ok ? brandColors.success700 : brandColors.slate }}
          >
            <Box
              component="span"
              aria-hidden="true"
              sx={{
                width: 22,
                height: 22,
                flex: 'none',
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                bgcolor: ok ? brandColors.success50 : brandColors.surface,
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              {ok ? '✓' : ''}
            </Box>
            <Box component="span" sx={visuallyHidden}>
              {ok ? L.RULE_MET : L.RULE_NOT_MET}:{' '}
            </Box>
            {L.RULES[rule]}
          </Box>
        );
      })}
    </Box>
  );
};

export default PasswordChecklist;
