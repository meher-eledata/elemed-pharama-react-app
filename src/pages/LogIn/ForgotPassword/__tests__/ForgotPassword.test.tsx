import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import ForgotPassword from '../ForgotPassword';
import brandTheme from '../../../../theme/brandTheme';
import { isOtpPreview } from '../../../../config/constants/authFeatures';

const mockRecovery = jest.fn();
jest.mock('../../../../redux/slices/authSlice', () => ({
  usePasswordRecoveryMutation: () => [mockRecovery, { isLoading: false }],
}));

jest.mock('../../../../config/constants/authFeatures', () => ({
  ...jest.requireActual('../../../../config/constants/authFeatures'),
  isOtpPreview: jest.fn(() => false),
}));
const mockIsOtpPreview = isOtpPreview as jest.MockedFunction<typeof isOtpPreview>;

const recoveryResult = (result: { resolve?: unknown; reject?: unknown }) =>
  mockRecovery.mockReturnValue({
    unwrap: () => ('reject' in result ? Promise.reject(result.reject) : Promise.resolve(result.resolve)),
  });

const renderPage = () =>
  render(
    <MemoryRouter>
      <ThemeProvider theme={brandTheme}>
        <ForgotPassword />
      </ThemeProvider>
    </MemoryRouter>
  );

const send = (userId: string) => {
  fireEvent.change(screen.getByLabelText('User ID'), { target: { value: userId } });
  fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));
};

describe('ForgotPassword (C1 / C2-E)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsOtpPreview.mockReturnValue(false);
  });

  it('shows C1 with the user ID field, the admin helper and Back to log in', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Forgot your password?' })).toBeInTheDocument();
    expect(screen.getByText('No problem. We’ll send a link to reset it.')).toBeInTheDocument();
    expect(screen.getByLabelText('User ID')).toHaveAttribute('autocomplete', 'username');
    expect(
      screen.getByText('No access to your email? Ask your clinic admin for help.')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute('href', '/');
  });

  it('has no Mobile number / Email switch outside preview hosts', () => {
    renderPage();
    expect(screen.queryByRole('group', { name: 'Send to' })).not.toBeInTheDocument();
    expect(screen.queryByText(/mobile/i)).not.toBeInTheDocument();
  });

  it('requires a user ID before calling the API', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));
    expect(screen.getByText('Enter your user ID.')).toBeInTheDocument();
    expect(mockRecovery).not.toHaveBeenCalled();
  });

  it('sends the trimmed user ID and shows C2-E "Check your email"', async () => {
    recoveryResult({ resolve: { message: 'ok' } });
    renderPage();
    send('  lakshmi.p  ');

    expect(await screen.findByRole('heading', { level: 1, name: 'Check your email' })).toHaveFocus();
    expect(mockRecovery).toHaveBeenCalledWith({ username: 'lakshmi.p' });
    expect(screen.getByText('We sent a reset link to the email on your account. It works only once.')).toBeInTheDocument();
    expect(screen.queryByText(/minutes/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to log in' })).toBeInTheDocument();
  });

  it('"Send it again" calls the endpoint again and confirms', async () => {
    recoveryResult({ resolve: { message: 'ok' } });
    renderPage();
    send('lakshmi.p');
    fireEvent.click(await screen.findByRole('button', { name: 'Send it again' }));

    expect(await screen.findByRole('status')).toHaveTextContent('We sent another link.');
    expect(mockRecovery).toHaveBeenCalledTimes(2);
  });

  it('"Send it again" shows the switched-off message if the account was deactivated meanwhile', async () => {
    recoveryResult({ resolve: { message: 'ok' } });
    renderPage();
    send('lakshmi.p');
    const again = await screen.findByRole('button', { name: 'Send it again' });
    recoveryResult({ reject: { status: 400, data: { error: 'Account is deactivated' } } });
    fireEvent.click(again);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This account is switched off. Ask your clinic admin to turn it back on.'
    );
    expect(screen.queryByText('We sent another link.')).not.toBeInTheDocument();
  });

  it.each([
    ['unknown user (400)', { status: 400, data: { error: 'User is not found.' } }, 'We couldn’t find that user ID. Please check it and try again.'],
    ['switched-off account (400)', { status: 400, data: { error: 'Account is deactivated' } }, 'This account is switched off. Ask your clinic admin to turn it back on.'],
    ['missing endpoint (404)', { status: 404, data: {} }, 'Password reset isn’t available right now. Please try again later or ask your admin for help.'],
    ['network failure', { status: 'FETCH_ERROR' }, 'We couldn’t send the reset link. Please try again.'],
  ])('keeps C1 and shows an inline error for %s', async (_name, err, message) => {
    recoveryResult({ reject: err });
    renderPage();
    send('nobody');
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('heading', { level: 1, name: 'Forgot your password?' })).toBeInTheDocument();
  });

  describe('preview hosts', () => {
    beforeEach(() => mockIsOtpPreview.mockReturnValue(true));

    it('offers Mobile number | Email with the real user ID form on the Email tab', async () => {
      recoveryResult({ resolve: { message: 'ok' } });
      renderPage();
      expect(screen.getByRole('button', { name: 'Email' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText('No problem. Choose where we send a link to reset it.')).toBeInTheDocument();
      send('lakshmi.p');
      await waitFor(() => expect(mockRecovery).toHaveBeenCalledWith({ username: 'lakshmi.p' }));
    });

    it('the Mobile tab is a stub: no API call, a preview notice and "Check your phone"', () => {
      renderPage();
      fireEvent.click(screen.getByRole('button', { name: 'Mobile number' }));
      expect(screen.getByRole('status')).toHaveTextContent('Preview: reset links are not sent by SMS yet.');

      fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '98480 21045' } });
      fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

      expect(screen.getByRole('heading', { level: 1, name: 'Check your phone' })).toHaveFocus();
      expect(
        screen.getByText('Reset links by SMS to +91 98xxx xx045 are coming soon. Use the Email tab for now.')
      ).toBeInTheDocument();
      expect(screen.queryByText(/we sent|we will send/i)).not.toBeInTheDocument();
      expect(mockRecovery).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Change number' }));
      expect(screen.getByLabelText('Mobile number')).toHaveValue('98480 21045');
      expect(screen.getByRole('heading', { level: 1, name: 'Forgot your password?' })).toHaveFocus();
    });
  });
});
