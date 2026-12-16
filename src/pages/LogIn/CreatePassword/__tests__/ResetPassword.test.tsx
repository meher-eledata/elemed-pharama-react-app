import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import ResetPassword from '../ResetPassword';
import brandTheme from '../../../../theme/brandTheme';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const mockReset = jest.fn();
jest.mock('../../../../redux/slices/authSlice', () => ({
  useResetPasswordMutation: () => [mockReset, { isLoading: false }],
}));

const resetResult = (result: { resolve?: unknown; reject?: unknown }) =>
  mockReset.mockReturnValue({
    unwrap: () => ('reject' in result ? Promise.reject(result.reject) : Promise.resolve(result.resolve)),
  });

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <ThemeProvider theme={brandTheme}>
        <ResetPassword />
      </ThemeProvider>
    </MemoryRouter>
  );

const type = (password: string, confirm: string) => {
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: password } });
  fireEvent.change(screen.getByLabelText('Type it again'), { target: { value: confirm } });
};

const rule = (name: string) => screen.getByText(name).closest('li') as HTMLElement;

describe('ResetPassword (C3 -> C4)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows C3 with the live checklist; Save stays disabled until every rule passes and both match', () => {
    renderAt('/reset-password?token=abc');
    expect(screen.getByRole('heading', { level: 1, name: 'Set a new password' })).toBeInTheDocument();
    expect(screen.getByText('Choose a password you have not used before.')).toBeInTheDocument();
    const save = screen.getByRole('button', { name: 'Save password' });
    expect(save).toBeDisabled();
    expect(screen.getByRole('list', { name: 'Password rules' }).querySelectorAll('li')).toHaveLength(4);
    expect(rule('At least 8 letters or numbers')).toHaveTextContent('Not yet');

    type('clinic', '');
    expect(rule('At least 1 letter')).toHaveTextContent('Done');
    expect(rule('At least 1 number')).toHaveTextContent('Not yet');

    type('Password123', 'Password123');
    expect(rule('Not a common password')).toHaveTextContent('Not yet');
    expect(save).toBeDisabled();

    type('Clinic2026', 'Clinic20');
    expect(screen.getByText('The two passwords are not the same yet.')).toBeInTheDocument();
    expect(save).toBeDisabled();

    type('Clinic2026', 'Clinic2026');
    expect(screen.queryByText('The two passwords are not the same yet.')).not.toBeInTheDocument();
    expect(save).toBeEnabled();
  });

  it('saves and shows C4 "Password changed" instead of redirecting on a timer', async () => {
    resetResult({ resolve: { message: 'ok' } });
    renderAt('/reset-password?token=abc');
    type('Clinic2026', 'Clinic2026');
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Password changed' })).toBeInTheDocument();
    expect(mockReset).toHaveBeenCalledWith({ token: 'abc', password: 'Clinic2026' });
    expect(screen.getByText('Log in with your new password.')).toBeInTheDocument();
    expect(screen.queryByText(/other computers/)).not.toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Go to log in' }));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows the expired state for a rejected token', async () => {
    resetResult({ reject: { status: 400, data: { error: 'Invalid or expired token.' } } });
    renderAt('/reset-password?token=used');
    type('Clinic2026', 'Clinic2026');
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'This link has expired' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Get a new link' }));
    expect(mockNavigate).toHaveBeenCalledWith('/forgot-password');
  });

  it('shows the expired state straight away without a token, and never calls the API', () => {
    renderAt('/reset-password');
    expect(screen.getByRole('heading', { level: 1, name: 'This link has expired' })).toBeInTheDocument();
    expect(screen.getByText('Reset links work only once. Please ask for a new one.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute('href', '/');
    expect(mockReset).not.toHaveBeenCalled();
  });

  it('keeps C3 with an inline alert for other failures', async () => {
    resetResult({ reject: { status: 500, data: { error: 'Server error' } } });
    renderAt('/reset-password?token=abc');
    type('Clinic2026', 'Clinic2026');
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t save your password. Please try again.');
  });
});
