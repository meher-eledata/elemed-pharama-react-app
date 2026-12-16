import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '../../redux/store';
import { Pages } from '../index';

// The real route table from src/pages/index.tsx, with each auth screen replaced by a
// marker: email links land on these paths, so a wrong mapping breaks reset and invites.
jest.mock('../LogIn/LogInLeft/LogInLeft', () => () => <div>LOGIN_SCREEN</div>);
jest.mock('../LogIn/ForgotPassword/ForgotPassword', () => () => <div>FORGOT_SCREEN</div>);
jest.mock('../LogIn/CreatePassword/ResetPassword', () => () => <div>RESET_SCREEN</div>);
jest.mock('../LogIn/CreatePassword/InviteWizard', () => () => <div>INVITE_SCREEN</div>);

const renderAt = (url: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[url]}>
        <Pages />
      </MemoryRouter>
    </Provider>
  );

describe('auth routes (src/pages/index.tsx)', () => {
  it.each([
    ['/', 'LOGIN_SCREEN'],
    ['/forgot-password', 'FORGOT_SCREEN'],
    ['/reset-password?token=abc', 'RESET_SCREEN'],
    ['/create-password?token=abc', 'INVITE_SCREEN'],
    ['/Create-password?token=abc', 'INVITE_SCREEN'],
    ['/accept-invite?token=abc', 'INVITE_SCREEN'],
  ])('%s renders %s inside the auth layout', (url, marker) => {
    renderAt(url);
    expect(screen.getByText(marker)).toBeInTheDocument();
    expect(screen.getByRole('complementary')).toBeInTheDocument(); // art panel of AuthLayout
  });
});
