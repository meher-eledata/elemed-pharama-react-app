import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import LogInRight from '../LogInRight';

describe('LogInRight (art panel)', () => {
  it('renders the heading, lead and the three feature cards', () => {
    render(<LogInRight />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Less running the clinic.More time for care.');
    expect(
      screen.getByText('The clinic companion that remembers everything, so your team can focus on patients, not paperwork.')
    ).toBeInTheDocument();
    ['One record. Every desk.', 'Learn it in a day.', 'Nothing slips through.'].forEach((title) =>
      expect(screen.getByText(title)).toBeInTheDocument()
    );
  });

  it('is a complementary landmark whose artwork is hidden from assistive tech', () => {
    const { container } = render(<LogInRight />);
    expect(screen.getByRole('complementary')).toBeInTheDocument();
    container.querySelectorAll('svg').forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
  });
});
