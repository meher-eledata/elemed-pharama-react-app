import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material/styles';
import LogInRight from '../LogInRight';
import brandTheme from '../../../../theme/brandTheme';

const renderWithTheme = (component: React.ReactElement) =>
  render(<ThemeProvider theme={brandTheme}>{component}</ThemeProvider>);

describe('LogInRight (art panel)', () => {
  it('renders the brand tagline and supporting line', () => {
    renderWithTheme(<LogInRight />);

    expect(screen.getByText('Less running the clinic. More time for care.')).toBeInTheDocument();
    expect(
      screen.getByText('The calm, connected system for doctor-owned clinics.')
    ).toBeInTheDocument();
  });

  it('renders the arcs as decorative, hidden from assistive tech', () => {
    const { container } = renderWithTheme(<LogInRight />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('viewBox', '-30 0 400 480');
    expect(svg).toHaveAttribute('preserveAspectRatio', 'xMinYMin slice');
    expect(svg?.querySelectorAll('path')).toHaveLength(2);
  });

  it('no longer renders a raster illustration or external fallback', () => {
    renderWithTheme(<LogInRight />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('applies a custom className when provided', () => {
    renderWithTheme(<LogInRight className="custom-class" />);

    expect(screen.getByRole('complementary')).toHaveClass('custom-class');
  });

  it('does not ship mockup sample claims', () => {
    const { container } = renderWithTheme(<LogInRight />);

    expect(container).not.toHaveTextContent(/trusted by|1800|encrypted/i);
  });
});
