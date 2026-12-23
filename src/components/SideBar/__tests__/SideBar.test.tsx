global.structuredClone = (val: any) => JSON.parse(JSON.stringify(val));

import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';
import { Sidebar } from '../SideBar';
import { brandColors } from '../../../theme/brandTokens';
import { SIDEBAR_LABELS } from '../../../config/label/SideBar.labels';

const theme = createTheme();

// Stub navigate so we can assert the route an item navigates to (the sidebar
// stores the destination on the item.route and calls navigate(route) on click).
const navigateSpy = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => navigateSpy,
}));

// Minimal auth store — Sidebar only reads state.auth.user.
const createStore = (user: any = { id: 1, role: 0 }) =>
  configureStore({
    reducer: {
      auth: (state = { user, token: 'JWT', isAuthenticated: true }) => state,
      org: (state = { organization: null, activeModules: [], loaded: false }) => state,
    },
  });

// Render the Sidebar at a given path. isOpen={true} forces the expanded layout
// so the ListItemText labels (which only render when open) are in the DOM.
const renderSidebar = (initialPath: string, isOpen = true) =>
  render(
    <Provider store={createStore()}>
      <ThemeProvider theme={theme}>
        <MemoryRouter initialEntries={[initialPath]}>
          <Sidebar isOpen={isOpen} />
          <button type="button">Outside</button>
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  );

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Sidebar', () => {
  describe('admin sidebar (on an /admin/* path)', () => {
    it('includes a "Master" entry alongside the other admin items', () => {
      renderSidebar('/admin/users');

      // The admin set is shown — labels mirror the dashboard tiles.
      expect(screen.getByText('Pharmacist access')).toBeInTheDocument();
      expect(screen.getByText('User Account Management')).toBeInTheDocument();
      expect(screen.getByText('Master')).toBeInTheDocument();
    });

    it('navigates to /admin/master when the admin "Master" entry is clicked', () => {
      renderSidebar('/admin/users');

      fireEvent.click(screen.getByText('Master'));

      expect(navigateSpy).toHaveBeenCalledWith('/admin/master');
    });

    it('renders exactly one "Master" entry in the admin set', () => {
      renderSidebar('/admin');

      expect(screen.getAllByText('Master')).toHaveLength(1);
    });

    it('renders the "Supplier Credit" admin entry (label from Admin.labels.ts)', () => {
      renderSidebar('/admin/users');

      expect(screen.getByText('Supplier Credit')).toBeInTheDocument();
    });

    it('navigates to /admin/supplier-credit when the "Supplier Credit" entry is clicked', () => {
      renderSidebar('/admin/users');

      fireEvent.click(screen.getByText('Supplier Credit'));

      expect(navigateSpy).toHaveBeenCalledWith('/admin/supplier-credit');
    });
  });

  describe('base (pharmacist) sidebar (on a non-admin path)', () => {
    it('still includes its own "Master" entry', () => {
      renderSidebar('/dashboard');

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Sales')).toBeInTheDocument();
      expect(screen.getByText('Master')).toBeInTheDocument();
    });

    it('navigates to the pharmacist /master route (unchanged) when its "Master" entry is clicked', () => {
      renderSidebar('/dashboard');

      fireEvent.click(screen.getByText('Master'));

      // Pharmacist Master route is /master, NOT /admin/master.
      expect(navigateSpy).toHaveBeenCalledWith('/master');
    });
  });

  describe('active item', () => {
    it('marks only the current route as the page: a white tile with the iris two-tone icon', () => {
      renderSidebar('/inventory');

      const active = screen.getByRole('button', { name: 'Inventory' });
      expect(active).toHaveAttribute('aria-current', 'page');
      expect(active).toHaveStyle({ backgroundColor: brandColors.white, color: brandColors.ink, height: '48px' });
      expect(active.querySelector('svg')).toHaveAttribute('stroke', brandColors.iris700);

      const rest = screen.getByRole('button', { name: 'Home' });
      expect(rest).not.toHaveAttribute('aria-current');
      expect(rest).toHaveStyle({ color: brandColors.ink });
      expect(rest).not.toHaveStyle({ backgroundColor: brandColors.white });
      expect(rest.querySelector('svg')).toHaveAttribute('stroke', brandColors.ink);
    });

    it('is an iris-300 rail, 72px wide when collapsed', () => {
      renderSidebar('/dashboard', false);
      expect(screen.getByRole('navigation', { name: SIDEBAR_LABELS.NAV_ARIA_LABEL })).toHaveStyle({
        backgroundColor: brandColors.iris300,
        width: '72px',
      });
    });

    it('marks the admin item for a nested admin route', () => {
      renderSidebar('/admin/reports/sales-tax');

      expect(screen.getByRole('button', { name: 'Reports' })).toHaveAttribute('aria-current', 'page');
      expect(screen.getAllByRole('button').filter((el) => el.getAttribute('aria-current') === 'page')).toHaveLength(1);
    });
  });

  describe('landmark and keyboard', () => {
    it('is a navigation landmark', () => {
      renderSidebar('/dashboard');
      expect(screen.getByRole('navigation', { name: SIDEBAR_LABELS.NAV_ARIA_LABEL })).toBeInTheDocument();
    });

    it('expands while keyboard focus is inside and collapses when it leaves', async () => {
      const user = userEvent.setup();
      renderSidebar('/dashboard', false);
      expect(screen.queryByText('Inventory')).not.toBeInTheDocument();

      await user.tab();
      expect(screen.getByRole('button', { name: 'Home' })).toHaveFocus();
      expect(screen.getByText('Inventory')).toBeInTheDocument();

      act(() => screen.getByRole('button', { name: 'Outside' }).focus());
      expect(screen.queryByText('Inventory')).not.toBeInTheDocument();
    });
  });
});
