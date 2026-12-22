import React from 'react';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import PaymentTypePieChart from '../PaymentTypePieChart';

// Live Sales Report split: the 0.5% and 0.1% slices' in-ring labels overlapped.
const DATA = [
  { id: 0, value: 994, label: 'Cash', color: '#3B82F6' },
  { id: 1, value: 5, label: 'Card', color: '#EF4444' },
  { id: 2, value: 1, label: 'UPI', color: '#10B981' },
];

describe('PaymentTypePieChart', () => {
  afterEach(() => jest.useRealTimers());

  it('labels large slices in the ring and leaves tiny slices to the legend/tooltip', () => {
    jest.useFakeTimers();
    render(<PaymentTypePieChart data={DATA} />);
    // Ring labels appear once the entry animation finishes.
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(screen.getByText('99.4%')).toBeInTheDocument();
    expect(screen.queryByText('0.5%')).not.toBeInTheDocument();
    expect(screen.queryByText('0.1%')).not.toBeInTheDocument();
  });
});
