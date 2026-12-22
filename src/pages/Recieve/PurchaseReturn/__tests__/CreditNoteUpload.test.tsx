import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CreditNoteUpload from '../CreditNoteUpload';

const scan = (bytes: number) => {
  const file = new File(['x'], 'cn.pdf', { type: 'application/pdf' });
  Object.defineProperty(file, 'size', { value: bytes });
  return file;
};

// The credit-note route is capped at 4 MB like every upload (it used to be 15 MB).
describe('CreditNoteUpload size limit', () => {
  it('refuses a scan over 4 MB', () => {
    const onFileSelect = jest.fn();
    render(<CreditNoteUpload label="Credit note" file={null} onFileSelect={onFileSelect} />);
    fireEvent.change(screen.getByTestId('credit-note-file-input'), {
      target: { files: [scan(4 * 1024 * 1024 + 1)] },
    });
    expect(screen.getByText('File must be 4 MB or smaller.')).toBeInTheDocument();
    expect(onFileSelect).not.toHaveBeenCalled();
  });

  it('accepts a scan at exactly 4 MB', () => {
    const onFileSelect = jest.fn();
    render(<CreditNoteUpload label="Credit note" file={null} onFileSelect={onFileSelect} />);
    const file = scan(4 * 1024 * 1024);
    fireEvent.change(screen.getByTestId('credit-note-file-input'), { target: { files: [file] } });
    expect(onFileSelect).toHaveBeenCalledWith(file);
  });
});
