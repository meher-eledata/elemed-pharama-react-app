import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Outlet } from 'react-router-dom';
import { Pages } from '../index';

// DashboardMain is rendered at /dashboard (pharmacist) and inside the
// /admin/reports KPIs tab. Only the former is on the Elemed brand.
jest.mock('../DashboardMain/DashboardMain', () => {
  const Probe = () => <div>{require('../../theme/brandAppTheme').useBrandUi() ? 'DASHBOARD_BRAND' : 'DASHBOARD_DEFAULT'}</div>;
  return { __esModule: true, default: Probe };
});
jest.mock('../../layouts/Dashboard', () => ({ DashboardLayout: () => <Outlet /> }));

const store = configureStore({
  reducer: {
    auth: (state = { isAuthenticated: true, token: 't', user: { id: 1, role: 0, first_name: 'A', last_name: 'B' } }) => state,
  },
});

const renderAt = (url: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[url]}>
        <Pages />
      </MemoryRouter>
    </Provider>
  );

describe('dashboard brand scope (src/pages/index.tsx)', () => {
  it('renders /dashboard inside BrandAppScope', () => {
    renderAt('/dashboard');
    expect(screen.getByText('DASHBOARD_BRAND')).toBeInTheDocument();
  });

  it('keeps the /admin/reports KPIs tab outside the brand scope', () => {
    renderAt('/admin/reports');
    expect(screen.getByText('DASHBOARD_DEFAULT')).toBeInTheDocument();
  });
});
