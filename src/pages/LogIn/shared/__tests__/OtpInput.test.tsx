import React, { useState } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import OtpInput from '../OtpInput';
import ResendLink from '../ResendLink';

const Harness: React.FC<{ onValue?: (v: string) => void }> = ({ onValue }) => {
  const [value, setValue] = useState('');
  return (
    <OtpInput
      value={value}
      onChange={(v) => {
        setValue(v);
        onValue?.(v);
      }}
    />
  );
};

const digit = (n: number) => screen.getByLabelText(`Digit ${n}`) as HTMLInputElement;
const values = () => [1, 2, 3, 4, 5, 6].map((n) => digit(n).value).join('|');

describe('OtpInput', () => {
  it('renders six labelled numeric boxes in a named group', () => {
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'One-time code' })).toBeInTheDocument();
    expect(digit(1)).toHaveAttribute('inputmode', 'numeric');
    expect(digit(1)).toHaveAttribute('autocomplete', 'one-time-code');
    expect(digit(6)).toBeInTheDocument();
  });

  it('auto-advances after a digit and ignores non-digits', () => {
    render(<Harness />);
    digit(1).focus();
    fireEvent.change(digit(1), { target: { value: '4' } });
    expect(digit(2)).toHaveFocus();
    fireEvent.change(digit(2), { target: { value: 'a' } });
    expect(values()).toBe('4|||||');
    expect(digit(2)).toHaveFocus();
  });

  it('overwrites a filled box with the newly typed digit', () => {
    render(<Harness />);
    fireEvent.change(digit(1), { target: { value: '4' } });
    fireEvent.change(digit(1), { target: { value: '47' } });
    expect(values()).toBe('7|||||');
  });

  it('Backspace on an empty box clears and focuses the previous one', () => {
    render(<Harness />);
    fireEvent.change(digit(1), { target: { value: '4' } });
    fireEvent.change(digit(2), { target: { value: '8' } });
    fireEvent.keyDown(digit(3), { key: 'Backspace' });
    expect(values()).toBe('4|||||');
    expect(digit(2)).toHaveFocus();
  });

  it('pastes a whole code across the boxes, stripping spaces', () => {
    const onValue = jest.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.paste(digit(1), { clipboardData: { getData: () => '482 913' } });
    expect(values()).toBe('4|8|2|9|1|3');
    expect(onValue).toHaveBeenLastCalledWith('482913');
  });

  it('typing into a later empty box fills the first empty box instead of leaving a gap', () => {
    render(<Harness />);
    fireEvent.change(digit(4), { target: { value: '7' } });
    expect(values()).toBe('7|||||');
    expect(digit(2)).toHaveFocus();
    fireEvent.paste(digit(5), { clipboardData: { getData: () => '12' } });
    expect(values()).toBe('7|1|2|||');
    expect(digit(4)).toHaveFocus();
  });

  it('moves with the arrow keys', () => {
    render(<Harness />);
    digit(3).focus();
    fireEvent.keyDown(digit(3), { key: 'ArrowLeft' });
    expect(digit(2)).toHaveFocus();
    fireEvent.keyDown(digit(2), { key: 'ArrowRight' });
    expect(digit(3)).toHaveFocus();
  });
});

describe('ResendLink', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('counts down, then enables "Resend code", and restarts after a resend', () => {
    const onResend = jest.fn();
    render(<ResendLink label="Resend code" onResend={onResend} />);
    expect(screen.getByRole('button', { name: 'Resend code in 0:30' })).toBeDisabled();

    act(() => {
      jest.advanceTimersByTime(6_000);
    });
    expect(screen.getByRole('button', { name: 'Resend code in 0:24' })).toBeDisabled();

    act(() => {
      jest.advanceTimersByTime(24_000);
    });
    const resend = screen.getByRole('button', { name: 'Resend code' });
    expect(resend).toBeEnabled();
    fireEvent.click(resend);
    expect(onResend).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Resend code in 0:30' })).toBeDisabled();
  });
});
