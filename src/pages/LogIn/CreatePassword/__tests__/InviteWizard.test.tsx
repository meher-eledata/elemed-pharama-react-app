import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import InviteWizard from '../InviteWizard';
import brandTheme from '../../../../theme/brandTheme';
import { isOtpPreview } from '../../../../config/constants/authFeatures';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const mockCreate = jest.fn();
jest.mock('../../../../redux/slices/authSlice', () => ({
  useCreatePasswordMutation: () => [mockCreate, { isLoading: false }],
}));

jest.mock('../../../../config/constants/authFeatures', () => ({
  ...jest.requireActual('../../../../config/constants/authFeatures'),
  isOtpPreview: jest.fn(() => false),
}));
const mockIsOtpPreview = isOtpPreview as jest.MockedFunction<typeof isOtpPreview>;

const createResult = (result: { resolve?: unknown; reject?: unknown }) =>
  mockCreate.mockReturnValue({
    unwrap: () => ('reject' in result ? Promise.reject(result.reject) : Promise.resolve(result.resolve)),
  });

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <ThemeProvider theme={brandTheme}>
        <InviteWizard />
      </ThemeProvider>
    </MemoryRouter>
  );

const toPledge = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Clinic2026' } });
  fireEvent.change(screen.getByLabelText('Type it again'), { target: { value: 'Clinic2026' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
};

describe('InviteWizard (D5-D10)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsOtpPreview.mockReturnValue(false);
  });

  it('walks D5 -> D7 -> D8 in 3 steps and saves only on "Finish setup", sending type invite', async () => {
    createResult({ resolve: { message: 'ok' } });
    renderAt('/create-password?token=tok');

    expect(screen.getByText('Step 1 of 3 · Set up your account')).toBeInTheDocument();
    const welcome = screen.getByRole('heading', { level: 1, name: 'Welcome to the team!' });
    // D5 is the first screen, not a swap: focus is left to the browser.
    expect(welcome).not.toHaveFocus();
    expect(screen.getByText('Let’s set up your account in 2 minutes.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Verify my mobile' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Step 2 of 3 · Set up your account')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Create your password' })).toHaveFocus();
    expect(screen.getByText('You will use this with your user ID to log in.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Clinic2026' } });
    fireEvent.change(screen.getByLabelText('Type it again'), { target: { value: 'Clinic2026' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(mockCreate).not.toHaveBeenCalled();

    expect(screen.getByText('Step 3 of 3 · Set up your account')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Before you start' })).toHaveFocus();
    expect(screen.getByText('Important actions are saved with your name and time.')).toBeInTheDocument();
    const finish = screen.getByRole('button', { name: 'Finish setup' });
    expect(finish).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'I understand and will keep patient information private.' }));
    expect(finish).toBeEnabled();
    fireEvent.click(finish);

    expect(await screen.findByRole('heading', { level: 1, name: 'You’re all set' })).toHaveFocus();
    expect(mockCreate).toHaveBeenCalledWith({ token: 'tok', password: 'Clinic2026', type: 'invite' });
    expect(screen.getByText('Your account is ready. Log in with your user ID and new password.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Go to log in' }));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows D10 when the token is rejected', async () => {
    createResult({ reject: { status: 400, data: { error: 'Invalid or expired token.' } } });
    renderAt('/accept-invite?token=used');
    toPledge();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Finish setup' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'This link has expired' })).toHaveFocus();
  });

  it('keeps D8 with an inline alert for other failures', async () => {
    createResult({ reject: { status: 400, data: { error: 'Password must be at least 8 characters long.' } } });
    renderAt('/create-password?token=tok');
    toPledge();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Finish setup' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Password must be at least 8 characters long.');
    expect(screen.getByRole('heading', { level: 1, name: 'Before you start' })).toBeInTheDocument();
  });

  it('shows D10 straight away without a token', () => {
    renderAt('/Create-password');
    expect(screen.getByRole('heading', { level: 1, name: 'This link has expired' })).toBeInTheDocument();
    expect(
      screen.getByText('Invite links work only once. Please ask your clinic admin to send a new one.')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'I already have an account' }));
    expect(mockNavigate).toHaveBeenCalledWith('/');
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('in preview, adds the D6 verify-mobile stub as step 2 of 4 without any API call', () => {
    mockIsOtpPreview.mockReturnValue(true);
    renderAt('/create-password?token=tok');
    expect(screen.getByText('Step 1 of 4 · Set up your account')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Verify my mobile' }));
    expect(screen.getByText('Step 2 of 4 · Set up your account')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Enter the code' })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Preview: codes are not sent yet.');

    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter all 6 digits.');

    fireEvent.paste(screen.getByLabelText('Digit 1'), { clipboardData: { getData: () => '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));
    expect(screen.getByText('Step 3 of 4 · Set up your account')).toBeInTheDocument();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('in preview, "Change number" on D6 returns to D5 and focuses its heading', () => {
    mockIsOtpPreview.mockReturnValue(true);
    renderAt('/create-password?token=tok');
    fireEvent.click(screen.getByRole('button', { name: 'Verify my mobile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Change number' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Welcome to the team!' })).toHaveFocus();
  });
});
