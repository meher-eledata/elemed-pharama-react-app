import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from '../AdminDashboard';
import { ADMIN_LABELS } from '../../../config/label/Admin.labels';

// The dashboard reads org context too (the compliance tile is module-gated), so
// the fixture store carries an `org` slice alongside `auth`.
const orgState = { organization: null, activeModules: ['pharmacy', 'compliance'], loaded: true };

const renderWithUser = (user: unknown) => {
  const store = configureStore({
    reducer: { auth: (state = { user }) => state, org: (state = orgState) => state },
    preloadedState: { auth: { user }, org: orgState },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    </Provider>
  );
};

describe('AdminDashboard greeting', () => {
  it('greets the logged-in user by full name', () => {
    renderWithUser({ username: 'aanderson', first_name: 'Alice', last_name: 'Anderson' });
    expect(screen.getByText(`${ADMIN_LABELS.GREETING_PREFIX}, Alice Anderson!`)).toBeInTheDocument();
    expect(screen.queryByText(/Guest/)).not.toBeInTheDocument();
  });

  it('falls back to the username when the name fields are empty', () => {
    renderWithUser({ username: 'aanderson', first_name: '', last_name: '' });
    expect(screen.getByText(`${ADMIN_LABELS.GREETING_PREFIX}, aanderson!`)).toBeInTheDocument();
  });

  it('never shows a placeholder name when there is no user', () => {
    renderWithUser(null);
    expect(screen.getByText(`${ADMIN_LABELS.GREETING_PREFIX}!`)).toBeInTheDocument();
  });
});

describe('AdminDashboard tiles', () => {
  const S = ADMIN_LABELS.SECTIONS;

  it('puts the greeting and subtitle in the page band and shows all ten tiles in order', () => {
    renderWithUser({ username: 'a', first_name: 'Alice', last_name: 'Anderson' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(`${ADMIN_LABELS.GREETING_PREFIX}, Alice Anderson!`);
    expect(screen.getByText(ADMIN_LABELS.SUBTITLE)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      S.DASHBOARD.TITLE,
      S.USER_MGMT.TITLE,
      S.REPORTS.TITLE,
      S.MASTER.TITLE,
      S.INVENTORY_ADJUSTMENT.TITLE,
      S.HISTORICAL_DATA.TITLE,
      S.SUPPLIER_CREDIT.TITLE,
      S.COMPLIANCE.TITLE,
      S.AUDIT.TITLE,
      S.SETTINGS.TITLE,
    ]);
    expect(screen.getByRole('button', { name: S.SETTINGS.ACTION })).toBeInTheDocument();
  });

  it('hides the Compliance tile when the org does not have the module', () => {
    const store = configureStore({
      reducer: {
        auth: (state = { user: null }) => state,
        org: (state = { organization: null, activeModules: ['pharmacy'], loaded: true }) => state,
      },
    });
    render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminDashboard />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.queryByRole('heading', { name: S.COMPLIANCE.TITLE })).toBeNull();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(9);
  });
});
