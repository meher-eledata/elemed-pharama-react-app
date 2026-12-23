import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { MainActionButton } from '..';
import { ReceiptIcon } from '../../icons/brand';
import { brandColors } from '../../../theme/brandTokens';

describe('MainActionButton', () => {
  it('is a native button that Enter and Space activate', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(<MainActionButton onClick={onClick}>New Sale</MainActionButton>);

    const button = screen.getByRole('button', { name: 'New Sale' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');

    button.focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('is 52px iris-300 with bold ink text and a decorative icon before the label', () => {
    render(<MainActionButton icon={<ReceiptIcon tone="onMain" />}>New Sale</MainActionButton>);
    const button = screen.getByRole('button', { name: 'New Sale' });
    expect(button).toHaveStyle({
      height: '52px',
      minWidth: '202px',
      backgroundColor: brandColors.iris300,
      color: brandColors.ink,
      fontSize: '17px',
      fontWeight: '700',
    });
    const svg = button.firstElementChild as Element;
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });
});
