import React, { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';

interface AuthHeadingProps {
  title: string;
  lead?: string;
  /** Move focus to the heading on mount: set on screens that replace another in place. */
  focus?: boolean;
}

/** h1 + optional lead line used by every auth screen. */
const AuthHeading: React.FC<AuthHeadingProps> = ({ title, lead, focus = false }) => {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus]);

  return (
    <Box>
      <Typography variant="h1" ref={ref} tabIndex={focus ? -1 : undefined} sx={{ '&:focus': { outline: 'none' } }}>
        {title}
      </Typography>
      {lead && (
        <Typography sx={{ mt: '8px', fontSize: '17px', lineHeight: 1.5, color: 'text.secondary', textWrap: 'pretty' }}>{lead}</Typography>
      )}
    </Box>
  );
};

export default AuthHeading;
