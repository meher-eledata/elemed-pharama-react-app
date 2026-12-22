import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

// Mock the RTK Query hook so we can control the create-user outcome without a real store/middleware.
const createUserMock = jest.fn();
jest.mock('../../../../redux/slices/adminSlice', () => ({
  useCreateUserMutation: () => [createUserMock, { isLoading: false }],
}));

import AddUserModal from '../AddUserModal';

const renderModal = () => {
  const store = configureStore({
    reducer: {
      auth: (state = { user: { id: 1, username: 'superadmin' } }) => state,
    },
  });
  return render(
    <Provider store={store}>
      <AddUserModal open onClose={jest.fn()} onSuccess={jest.fn()} />
    </Provider>
  );
};

// Fills the minimum set of fields validateForm() requires for an Admin account.
const fillValidForm = async () => {
  fireEvent.change(screen.getByPlaceholderText('Enter first name'), { target: { value: 'Jane' } });
  fireEvent.change(screen.getByPlaceholderText('Enter last name'), { target: { value: 'Doe' } });
  fireEvent.change(screen.getByPlaceholderText('Enter email ID'), { target: { value: 'jane@example.com' } });
  fireEvent.change(screen.getByPlaceholderText('Enter mobile number'), { target: { value: '9998887777' } });

  // Address line 1 lives in a collapsible block — reveal it first.
  fireEvent.click(screen.getByRole('button', { name: /add address/i }));
  fireEvent.change(screen.getByPlaceholderText('Enter street address'), { target: { value: '1 Main St' } });

  // Identity document is the first Select; picking it reveals the number field.
  fireEvent.mouseDown(screen.getAllByRole('combobox')[0]);
  fireEvent.click(await screen.findByRole('option', { name: 'Aadhar Card' }));
  fireEvent.change(screen.getByPlaceholderText('Enter Aadhar Card Number'), { target: { value: 'AADHAAR123' } });

  // Role is the second Select; Admin avoids the pharmacist-certificate requirement.
  fireEvent.mouseDown(screen.getAllByRole('combobox')[1]);
  fireEvent.click(await screen.findByRole('option', { name: 'Admin' }));
};

describe('AddUserModal — confirm dialog on create-user error', () => {
  beforeEach(() => jest.clearAllMocks());

  it('closes the confirmation dialog and surfaces the backend error when createUser rejects', async () => {
    createUserMock.mockReturnValue({
      unwrap: () =>
        Promise.reject({ status: 409, data: { error: 'A user with this email already exists' } }),
    });

    renderModal();
    await fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    // The confirm-registration sub-dialog opens.
    const okButton = await screen.findByRole('button', { name: 'Ok' });
    fireEvent.click(okButton);

    // On rejection the confirm dialog must NOT hang open — it closes (regression guard).
    await waitFor(() => {
      expect(screen.queryByText(/Confirm User Reg/i)).not.toBeInTheDocument();
    });

    // The real backend message (error.data.error) reaches the toast, not a generic fallback.
    expect(await screen.findByText('A user with this email already exists')).toBeInTheDocument();

    // The Add User form stays open with data preserved so the user can correct and resubmit.
    expect(screen.getByPlaceholderText('Enter email ID')).toHaveValue('jane@example.com');
  });
});

// Both files go to POST /admin/create-user in ONE multipart request, so the 4 MB
// limit is on their sum. Two 3 MB files each pass the per-file check but make a
// body the gateway refuses — which would then read as "max 4 MB" to the user.
describe('AddUserModal — combined upload size', () => {
  beforeEach(() => jest.clearAllMocks());

  const fileOf = (name: string, bytes: number) => {
    const file = new File(['%PDF'], name, { type: 'application/pdf' });
    Object.defineProperty(file, 'size', { value: bytes });
    return file;
  };
  const MB = 1024 * 1024;

  const fillPharmacist = async () => {
    await fillValidForm();
    fireEvent.mouseDown(screen.getAllByRole('combobox')[1]);
    fireEvent.click(await screen.findByRole('option', { name: 'Pharmacist' }));
  };
  // An attached field swaps its input for the file name, so the first remaining
  // input is always the next empty field (ID document, then certificate).
  const attach = (file: File) => {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
  };

  it('refuses two files that are each allowed but too large together, and sends nothing', async () => {
    renderModal();
    await fillPharmacist();
    expect(screen.getAllByText('PNG, JPEG or PDF. Max 4 MB for all files together.')).toHaveLength(2);
    attach(fileOf('id.pdf', 3 * MB));
    attach(fileOf('cert.pdf', 3 * MB));

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findAllByText('Together the files must be 4 MB or less.')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Ok' })).not.toBeInTheDocument();
    expect(createUserMock).not.toHaveBeenCalled();

    // Replacing either file with a smaller one clears the combined error.
    fireEvent.click(screen.getAllByRole('button', { name: 'remove file' })[1]);
    await waitFor(() =>
      expect(screen.queryByText('Together the files must be 4 MB or less.')).not.toBeInTheDocument(),
    );
    attach(fileOf('cert.pdf', MB));
    await waitFor(() =>
      expect(screen.queryByText('Together the files must be 4 MB or less.')).not.toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Ok' })).toBeInTheDocument();
  });

  it('accepts files that fit together', async () => {
    renderModal();
    await fillPharmacist();
    attach(fileOf('id.pdf', 2 * MB));
    attach(fileOf('cert.pdf', 2 * MB));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: 'Ok' })).toBeInTheDocument();
  });
});
