import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrandAppScope from '../../../theme/BrandAppScope';
import { brandColors } from '../../../theme/brandTokens';
import ConfirmationDialog from '../ConfirmationDialog';

const dialog = (
  <ConfirmationDialog
    open
    title="Delete Items"
    message="Are you sure?"
    onClose={jest.fn()}
    onConfirm={jest.fn()}
    confirmLabel="Yes"
    cancelLabel="Cancel"
  />
);

describe('ConfirmationDialog brand look', () => {
  it('inside BrandAppScope: 48px iris-300 confirm, iris-100 cancel, ink title on a line-bordered card', () => {
    render(<BrandAppScope>{dialog}</BrandAppScope>);
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveStyle({
      backgroundColor: brandColors.iris300,
      color: brandColors.ink,
      height: '48px',
    });
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveStyle({
      backgroundColor: brandColors.iris100,
      color: brandColors.iris700,
    });
    expect(screen.getByText('Delete Items')).toHaveStyle({ color: brandColors.ink, fontSize: '18px' });
    expect(screen.getByRole('dialog')).toHaveStyle({ border: `1px solid ${brandColors.line}`, borderRadius: '16px' });
  });

  it('outside the scope: the old purple confirm and grey cancel', () => {
    render(dialog);
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveStyle({
      backgroundColor: '#5C17E5',
      color: '#FFFFFF',
      height: '40px',
    });
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveStyle({
      backgroundColor: '#F5F5F5',
      color: '#616161',
    });
    expect(screen.getByText('Delete Items')).toHaveStyle({ color: '#1A212B' });
    expect(screen.getByRole('dialog')).toHaveStyle({ border: '1px solid #E5E7EB' });
  });
});
