import React, { useState } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import OtpInput, { isOtpComplete } from '../OtpInput';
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

  it('typing into a later box edits that box only', () => {
    render(<Harness />);
    fireEvent.change(digit(4), { target: { value: '7' } });
    expect(values()).toBe('|||7||');
    expect(digit(5)).toHaveFocus();
  });

  // Regression: the value used to be a contiguous string, so clearing box 3 shifted
  // boxes 4-6 left and the next keystroke overwrote one of them.
  it('Backspace in a middle box clears that box without shifting the others', () => {
    const onValue = jest.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.paste(digit(1), { clipboardData: { getData: () => '482913' } });
    fireEvent.change(digit(3), { target: { value: '' } });
    expect(values()).toBe('4|8||9|1|3');
    expect(isOtpComplete(onValue.mock.calls.at(-1)[0])).toBe(false);

    fireEvent.change(digit(3), { target: { value: '5' } });
    expect(values()).toBe('4|8|5|9|1|3');
    expect(onValue).toHaveBeenLastCalledWith('485913');
    expect(isOtpComplete('485913')).toBe(true);
  });

  it('Backspace on an empty middle box clears the previous box only', () => {
    render(<Harness />);
    fireEvent.paste(digit(1), { clipboardData: { getData: () => '482913' } });
    fireEvent.change(digit(3), { target: { value: '' } });
    fireEvent.keyDown(digit(3), { key: 'Backspace' });
    expect(values()).toBe('4|||9|1|3');
    expect(digit(2)).toHaveFocus();
  });

  // Seen live: a full code pasted into box 3 lost its last digits.
  it('fills every box from the first when a whole code is pasted into a later box', () => {
    const onValue = jest.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.change(digit(1), { target: { value: '1' } });
    fireEvent.change(digit(2), { target: { value: '2' } });
    fireEvent.paste(digit(3), { clipboardData: { getData: () => '482913' } });
    expect(values()).toBe('4|8|2|9|1|3');
    expect(onValue).toHaveBeenLastCalledWith('482913');
    expect(digit(6)).toHaveFocus();
  });

  it('distributes a partial paste from the box pasted into', () => {
    render(<Harness />);
    fireEvent.paste(digit(4), { clipboardData: { getData: () => '12' } });
    expect(values()).toBe('|||1|2|');
    expect(digit(6)).toHaveFocus();
    // More digits than boxes left: the remainder is dropped, nothing wraps.
    fireEvent.paste(digit(5), { clipboardData: { getData: () => '987' } });
    expect(values()).toBe('|||1|9|8');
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
