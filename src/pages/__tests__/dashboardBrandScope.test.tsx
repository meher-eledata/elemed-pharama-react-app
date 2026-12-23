import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Outlet } from 'react-router-dom';
import { Pages } from '../index';

// Only /dashboard, /sales/new and the /admin home are on the Elemed brand.
// DashboardMain is also rendered inside the /admin/reports KPIs tab, which
// keeps the old look; so do the other sales pages.
// A function declaration, so it is hoisted with the jest.mock calls.
function mockProbe(name: string) {
  const Probe = () => (
    <div>{`${name}_${require('../../theme/brandAppTheme').useBrandUi() ? 'BRAND' : 'DEFAULT'}`}</div>
  );
  return { __esModule: true, default: Probe };
}
jest.mock('../DashboardMain/DashboardMain', () => mockProbe('DASHBOARD'));
jest.mock('../Sales/salepage', () => mockProbe('NEW_SALE'));
jest.mock('../Sales/SaleHistory', () => mockProbe('SALE_HISTORY'));
jest.mock('../Sales/SalesReceipt', () => mockProbe('SALES_RECEIPT'));
jest.mock('../Admin/AdminDashboard', () => mockProbe('ADMIN_HOME'));
jest.mock('../../layouts/Dashboard', () => ({ DashboardLayout: () => <Outlet /> }));

const store = configureStore({
  reducer: {
    auth: (state = { isAuthenticated: true, token: 't', user: { id: 1, role: 0, first_name: 'A', last_name: 'B' } }) => state,
    org: (state = { organization: null, activeModules: [], loaded: false }) => state,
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

describe('Elemed brand scope by route (src/pages/index.tsx)', () => {
  it.each([
    ['/dashboard', 'DASHBOARD_BRAND'],
    ['/sales/new', 'NEW_SALE_BRAND'],
    ['/admin', 'ADMIN_HOME_BRAND'],
  ])('renders %s inside BrandAppScope', (url, text) => {
    renderAt(url);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it.each([
    ['/sales', 'SALE_HISTORY_DEFAULT'],
    ['/sales/receipt', 'SALES_RECEIPT_DEFAULT'],
    ['/admin/reports', 'DASHBOARD_DEFAULT'],
  ])('keeps %s outside the brand scope', (url, text) => {
    renderAt(url);
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
