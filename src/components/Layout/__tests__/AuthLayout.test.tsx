import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Button } from '@mui/material';
import { AuthLayout } from '..';

let mockIdleEnabled = false;
jest.mock('../../../config/constants/authFeatures', () => ({
  ...jest.requireActual('../../../config/constants/authFeatures'),
  get IDLE_LOGOUT_ENABLED() {
    return mockIdleEnabled;
  },
}));

const renderLayout = (idleEnabled: boolean) => {
  mockIdleEnabled = idleEnabled;
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<AuthLayout />}>
          <Route index element={<Button variant="contained">Child action</Button>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
};

describe('AuthLayout', () => {
  it('renders the banner, the routed page in main, the footer and the art panel', () => {
    renderLayout(false);
    expect(screen.getByAltText('elemed')).toBeInTheDocument();
    expect(screen.getByText('One system for your whole clinic.')).toBeInTheDocument();
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('button', { name: 'Child action' }));
    expect(screen.getByRole('complementary')).toBeInTheDocument();
  });

  it('applies the brand theme to routed auth pages', () => {
    renderLayout(false);
    expect(screen.getByRole('button', { name: 'Child action' })).toHaveStyle({
      backgroundColor: '#B7B0F7',
      color: '#1E1B2E',
    });
  });

  it('footer: privacy line only, and no placeholder links, while idle logout is off', () => {
    renderLayout(false);
    expect(screen.getByRole('contentinfo')).toHaveTextContent(/^Your data is private to your clinic\.$/);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('footer: adds the shared-computer sentence when idle logout is on', () => {
    renderLayout(true);
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Your data is private to your clinic. On a shared computer we log you out after 15 minutes of no use.'
    );
  });
});
