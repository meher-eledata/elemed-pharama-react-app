import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import LegalPlaceholder from '../LegalPlaceholder';

describe('LegalPlaceholder', () => {
  it('shows the page title, the not-ready note and a way back to log in', () => {
    render(
      <MemoryRouter>
        <LegalPlaceholder title="Privacy Policy" />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeInTheDocument();
    expect(screen.getByText('This page is being prepared.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute('href', '/');
  });
});
