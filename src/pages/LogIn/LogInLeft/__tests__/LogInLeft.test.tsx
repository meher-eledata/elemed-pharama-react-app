import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import LogInLeft from '../LogInLeft';
import { authApi, authSlice } from '../../../../redux/slices/authSlice';
import brandTheme from '../../../../theme/brandTheme';
import { isOtpPreview } from '../../../../config/constants/authFeatures';
import { PRIVACY_URL, TERMS_URL } from '../../../../config/constants/legalLinks';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const mockLogin = jest.fn();
jest.mock('../../../../redux/slices/authSlice', () => ({
  ...jest.requireActual('../../../../redux/slices/authSlice'),
  useLoginMutation: () => [mockLogin, { isLoading: false }],
}));

jest.mock('../../../../config/constants/authFeatures', () => ({
  ...jest.requireActual('../../../../config/constants/authFeatures'),
  isOtpPreview: jest.fn(() => false),
}));
const mockIsOtpPreview = isOtpPreview as jest.MockedFunction<typeof isOtpPreview>;

const renderLogin = () => {
  const store = configureStore({
    reducer: { auth: authSlice.reducer, [authApi.reducerPath]: authApi.reducer },
    middleware: (gdm) => gdm().concat(authApi.middleware),
  });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ThemeProvider theme={brandTheme}>
          <LogInLeft />
        </ThemeProvider>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

const expectLegalLine = (action: string) => {
  const line = screen.getByText((_, el) => el?.tagName === 'P' && el.textContent?.startsWith('By clicking') === true);
  // textContent includes the screen-reader-only "(opens in new tab)" on each link.
  expect(line).toHaveTextContent(
    `By clicking ‘${action}’, you acknowledge the Terms of Service (opens in new tab) and Privacy Policy (opens in new tab).`
  );
  const links = within(line).getAllByRole('link');
  expect(links.map((l) => l.getAttribute('href'))).toEqual([TERMS_URL, PRIVACY_URL]);
  for (const [name, link] of [['Terms of Service', links[0]], ['Privacy Policy', links[1]]] as const) {
    expect(link).toHaveAccessibleName(`${name} (opens in new tab)`);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // Underline follows the muted text colour, not MUI's faint 40% primary tint.
    expect(link).not.toHaveStyle({ textDecorationColor: 'rgba(183, 176, 247, 0.4)' });
  }
  return links;
};

const loginResult = (result: { resolve?: unknown; reject?: unknown }) =>
  mockLogin.mockReturnValue({
    unwrap: () => ('reject' in result ? Promise.reject(result.reject) : Promise.resolve(result.resolve)),
  });

const submit = (username = 'lakshmi.p', password = 'secret123') => {
  fireEvent.change(screen.getByLabelText('User ID'), { target: { value: username } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
};

describe('LogInLeft (A1 log in)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsOtpPreview.mockReturnValue(false);
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('A1 layout and fields', () => {
    it('shows the fixed heading, labelled fields and the forgot link', () => {
      renderLogin();
      expect(screen.getByRole('heading', { level: 1, name: 'Log in to begin today’s care.' })).toBeInTheDocument();
      expect(screen.getByLabelText('User ID')).toHaveAttribute('autocomplete', 'username');
      expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'current-password');
      expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
      expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot-password');
    });

    it('toggles the password with the in-field Show / Hide button', () => {
      renderLogin();
      const password = screen.getByLabelText('Password');
      const toggle = screen.getByRole('button', { name: 'Show password' });
      expect(toggle).toHaveTextContent('Show');
      fireEvent.click(toggle);
      expect(password).toHaveAttribute('type', 'text');
      expect(toggle).toHaveTextContent('Hide');
      fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
      expect(password).toHaveAttribute('type', 'password');
    });

    it('shows the legal line under Log in, and its links open a new tab without submitting', () => {
      renderLogin();
      const links = expectLegalLine('Log in');
      fireEvent.change(screen.getByLabelText('User ID'), { target: { value: 'lakshmi.p' } });
      fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } });
      links.forEach((link) => fireEvent.click(link));
      expect(mockLogin).not.toHaveBeenCalled();
      expect(screen.queryByText('Enter your user ID.')).not.toBeInTheDocument();
      expect(screen.queryByText('Enter your password.')).not.toBeInTheDocument();
      expect(screen.getByLabelText('User ID')).toHaveValue('lakshmi.p');
      expect(screen.getByLabelText('Password')).toHaveValue('secret123');
    });

    it('shows field-level messages and does not call the API when fields are empty', () => {
      renderLogin();
      fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
      expect(screen.getByText('Enter your user ID.')).toBeInTheDocument();
      expect(screen.getByText('Enter your password.')).toBeInTheDocument();
      expect(mockLogin).not.toHaveBeenCalled();
    });
  });

  describe('A3 success goes straight to the role home', () => {
    it.each([
      [0, '/admin'],
      [1, '/dashboard'],
    ])('role %s -> %s, with credentials stored and no success screen', async (role, route) => {
      loginResult({ resolve: { token: 't0k', user: { id: 1, username: 'lakshmi.p', role } } });
      const store = renderLogin();
      submit('  lakshmi.p ', ' pass with spaces ');

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith(route));
      expect(mockNavigate).toHaveBeenCalledTimes(1);
      expect(mockLogin).toHaveBeenCalledWith({ username: 'lakshmi.p', password: ' pass with spaces ' });
      expect(store.getState().auth.isAuthenticated).toBe(true);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('A4 inline errors (role=alert, not a snackbar)', () => {
    it.each([
      ['Invalid credentials', 'User ID or password is not right. Please check and try again.'],
      ['Account is deactivated', 'This account is switched off. Ask your clinic admin to turn it back on.'],
    ])('400 "%s"', async (error, message) => {
      loginResult({ reject: { status: 400, data: { error } } });
      const store = renderLogin();
      submit();
      expect(await screen.findByRole('alert')).toHaveTextContent(message);
      expect(mockNavigate).not.toHaveBeenCalled();
      expect(store.getState().auth.isAuthenticated).toBe(false);
    });

    it.each([
      ['a network failure', { status: 'FETCH_ERROR', error: 'TypeError: Failed to fetch' }],
      ['a 500', { status: 500, data: { error: 'Server error' } }],
    ])('shows the generic message for %s', async (_name, err) => {
      loginResult({ reject: err });
      renderLogin();
      submit();
      expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t log you in. Please try again.');
    });

    it('turns the server "required" 400 into field-level messages', async () => {
      loginResult({ reject: { status: 400, data: { error: 'Username and password are required' } } });
      renderLogin();
      submit();
      expect(await screen.findByText('Enter your user ID.')).toBeInTheDocument();
      expect(screen.getByText('Enter your password.')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('appends the tries-left sentence when the backend sends tries_left (dormant today)', async () => {
      loginResult({ reject: { status: 400, data: { error: 'Invalid credentials', tries_left: 4 } } });
      renderLogin();
      submit();
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'User ID or password is not right. Please check and try again. 4 tries left, then the account locks for 15 minutes.'
      );
    });

    it('clears the alert when the password is edited', async () => {
      loginResult({ reject: { status: 400, data: { error: 'Invalid credentials' } } });
      renderLogin();
      submit();
      await screen.findByRole('alert');
      fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'again' } });
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('A5 locked (dormant until the backend locks accounts)', () => {
    it('shows the locked screen for a 423 with the try-again time', async () => {
      loginResult({ reject: { status: 423, data: { locked_until: '2026-12-16T09:20:00' } } });
      renderLogin();
      submit();
      const heading = await screen.findByRole('heading', { level: 1, name: 'Account locked for 15 minutes' });
      expect(heading).toHaveFocus();
      expect(
        screen.getByText('There were 5 wrong tries. This keeps patient records safe. You can try again at 9:20 am.')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Need it now? Ask your clinic admin for help.')
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Reset my password' }));
      expect(mockNavigate).toHaveBeenCalledWith('/forgot-password');
    });

    it('omits the time without locked_until and goes back to the form', async () => {
      loginResult({ reject: { status: 403, data: { code: 'ACCOUNT_LOCKED' } } });
      renderLogin();
      submit();
      expect(await screen.findByText('There were 5 wrong tries. This keeps patient records safe.')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Back to log in' }));
      expect(screen.getByRole('heading', { level: 1, name: 'Log in to begin today’s care.' })).toHaveFocus();
    });
  });

  describe('A6 idle notice', () => {
    it('shows the notice once and clears the flag', () => {
      sessionStorage.setItem('pharma_idle_logout', '1');
      renderLogin();
      expect(screen.getByRole('status')).toHaveTextContent(
        'You were logged out after 15 minutes of no use. Please log in again.'
      );
      expect(screen.getByRole('status')).not.toHaveTextContent(/saved/i);
      expect(sessionStorage.getItem('pharma_idle_logout')).toBeNull();
    });

    it('is absent without the flag', () => {
      renderLogin();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
  });

  describe('OTP preview gate', () => {
    it('has no OTP entry point outside preview hosts', () => {
      renderLogin();
      expect(screen.queryByRole('button', { name: 'Log in with OTP instead' })).not.toBeInTheDocument();
      expect(screen.queryByText(/OTP/)).not.toBeInTheDocument();
    });

    it('in preview, the OTP stubs never call the API or log in', async () => {
      mockIsOtpPreview.mockReturnValue(true);
      const store = renderLogin();

      fireEvent.click(screen.getByRole('button', { name: 'Log in with OTP instead' }));
      expect(screen.getByRole('heading', { level: 1, name: 'Log in with OTP' })).toHaveFocus();
      expect(screen.getByRole('status')).toHaveTextContent('Preview: codes are not sent yet.');

      const group = screen.getByRole('group', { name: 'Send to' });
      expect(within(group).getByRole('button', { name: 'Mobile number' })).toHaveAttribute('aria-pressed', 'true');
      expectLegalLine('Send code');

      fireEvent.click(screen.getByRole('button', { name: 'Send code' }));
      expect(screen.getByText('Enter a 10-digit mobile number.')).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '98480 21045' } });
      fireEvent.click(screen.getByRole('button', { name: 'Send code' }));

      expect(screen.getByRole('heading', { level: 1, name: 'Enter the code' })).toHaveFocus();
      expect(screen.getByText('Enter the 6-digit code for +91 98xxx xx045.')).toBeInTheDocument();
      expect(screen.queryByText(/we sent/i)).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Resend code in 0:30/ })).toBeDisabled();

      fireEvent.paste(screen.getByLabelText('Digit 1'), { clipboardData: { getData: () => '482913' } });
      fireEvent.click(screen.getByRole('button', { name: 'Verify and log in' }));
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Code login isn’t available yet. Please log in with your password.'
      );

      expect(mockLogin).not.toHaveBeenCalled();
      expect(mockNavigate).not.toHaveBeenCalled();
      expect(store.getState().auth).toMatchObject({ isAuthenticated: false, token: null });
      expect(localStorage.getItem('pharma_auth_token')).toBeNull();
    });

    it('in preview, the email variant masks the address and offers "Change email"', () => {
      mockIsOtpPreview.mockReturnValue(true);
      renderLogin();
      fireEvent.click(screen.getByRole('button', { name: 'Log in with OTP instead' }));
      fireEvent.click(screen.getByRole('button', { name: 'Email' }));
      expect(screen.getByRole('button', { name: 'Email' })).toHaveAttribute('aria-pressed', 'true');
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'lakshmi.p@example.com' } });
      fireEvent.click(screen.getByRole('button', { name: 'Send code' }));
      expect(screen.getByText('Enter the 6-digit code for la****@example.com.')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Change email' }));
      fireEvent.click(screen.getByRole('button', { name: 'Log in with password instead' }));
      expect(screen.getByRole('heading', { level: 1, name: 'Log in to begin today’s care.' })).toBeInTheDocument();
    });
  });
});
