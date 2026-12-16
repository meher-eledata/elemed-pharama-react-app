import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Button } from '@mui/material';
import { AuthLayout } from '..';

const renderLayout = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<AuthLayout />}>
          <Route index element={<Button variant="contained">Child action</Button>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe('AuthLayout', () => {
  it('renders the wordmark, the routed page and the art panel', () => {
    renderLayout();

    expect(screen.getByAltText('Elemed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Child action' })).toBeInTheDocument();
    expect(screen.getByText('Less running the clinic. More time for care.')).toBeInTheDocument();
  });

  it('applies the brand theme to routed auth pages', () => {
    renderLayout();

    // Brand primary button: iris-300 ground with ink text.
    expect(screen.getByRole('button', { name: 'Child action' })).toHaveStyle({
      backgroundColor: '#B7B0F7',
      color: '#1E1B2E',
    });
  });
});
