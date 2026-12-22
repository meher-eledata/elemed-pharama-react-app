import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../../../redux/slices/authSlice';
import { complianceApi } from '../../../../redux/slices/complianceApi';
import UploadVersionModal from '../UploadVersionModal';

// The real picker needs the x-date-pickers adapter; a button that sets a date is
// all this test needs. StandardButton stays real.
jest.mock('../../../../components/Common', () => {
  const actual = jest.requireActual('../../../../components/Common');
  const dayjs = jest.requireActual('dayjs');
  return {
    __esModule: true,
    ...actual,
    PharmaDatePicker: ({ onChange }: { onChange: (value: unknown) => void }) => (
      <button type="button" onClick={() => onChange(dayjs('2026-01-01'))}>
        pick date
      </button>
    ),
  };
});

const respond413 = (body: unknown) => {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const contentType = typeof body === 'string' ? 'text/html' : 'application/json';
  global.fetch = jest.fn(async () => ({
    ok: false, status: 413, headers: new Headers({ 'content-type': contentType }),
    json: async () => JSON.parse(text), text: async () => text, clone() { return this; },
  })) as any;
};

const uploadSmallFile = async () => {
  const store = configureStore({
    reducer: { auth: authReducer, [complianceApi.reducerPath]: complianceApi.reducer },
    middleware: (gdm) => gdm().concat(complianceApi.middleware),
  });
  render(
    <Provider store={store}>
      <UploadVersionModal open documentId={5} documentTitle="Drug Licence" onClose={jest.fn()} onToast={jest.fn()} />
    </Provider>,
  );
  const file = new File(['%PDF'], 'licence.pdf', { type: 'application/pdf' });
  fireEvent.change(screen.getByTestId('compliance-file-input'), { target: { files: [file] } });
  fireEvent.click(screen.getAllByText('pick date')[0]);
  fireEvent.click(screen.getByRole('button', { name: 'Upload' }));
};

describe('UploadVersionModal — 413 Payload Too Large', () => {
  it("shows the backend's own 413 message", async () => {
    respond413({ error: 'File too large. Max 4MB.' });
    await uploadSmallFile();
    expect(await screen.findByText('File too large. Max 4MB.')).toBeInTheDocument();
  });

  // API Gateway's own 413 is not JSON: RTK Query reports PARSING_ERROR with
  // originalStatus 413, and its raw body must not reach the user.
  it('explains a non-JSON gateway 413 instead of showing its body', async () => {
    respond413('<html><body>HTTP content length exceeded 10485760 bytes.</body></html>');
    await uploadSmallFile();
    expect(
      await screen.findByText(
        'File too large, max 4 MB. Choose a smaller file or a lower-resolution scan.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/content length exceeded/)).not.toBeInTheDocument();
  });

  it("explains a JSON gateway 413 in the module's words instead of the gateway's", async () => {
    respond413({ message: 'Request Too Long' });
    await uploadSmallFile();
    expect(
      await screen.findByText(
        'File too large, max 4 MB. Choose a smaller file or a lower-resolution scan.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText('Request Too Long')).not.toBeInTheDocument();
  });
});
