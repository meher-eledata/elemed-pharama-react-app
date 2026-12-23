import React, { useLayoutEffect } from 'react';
import { Box } from '@mui/material';
import BrandPageBand, { BrandPageBandProps } from './BrandPageBand';
import { useShellPage } from '../../layouts/Dashboard/ShellPageContext';

// A brand page: the title band flush under the top bar, then the content in a
// 16px-gap column. Turns on the shell's bleed mode while mounted.
const BrandPage: React.FC<BrandPageBandProps & { children: React.ReactNode }> = ({ title, subtitle, children }) => {
  const { setBleed } = useShellPage();
  useLayoutEffect(() => {
    setBleed(true);
    return () => setBleed(false);
  }, [setBleed]);

  return (
    <>
      <BrandPageBand title={title} subtitle={subtitle} />
      <Box sx={{ padding: '28px 32px 40px', display: 'flex', flexDirection: 'column', gap: '16px' }}>{children}</Box>
    </>
  );
};

export default BrandPage;
