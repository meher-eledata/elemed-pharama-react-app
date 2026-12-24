import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '..';
import { brandColors } from '../../../theme/brandTokens';

jest.mock('../../../components/SideBar/SideBar', () => ({ Sidebar: () => null }));
jest.mock('../../../components/TopBar/TopBar', () => ({ TopBar: () => null }));
jest.mock('react-redux', () => ({
  useSelector: (select: (state: unknown) => unknown) => select({ auth: { user: null } }),
}));

// The column that holds the top bar and the routed page.
const pageColumnAt = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={<DashboardLayout />} />
      </Routes>
    </MemoryRouter>
  );
  return screen.getByRole('main').parentElement as HTMLElement;
};

describe('DashboardLayout surface', () => {
  it.each(['/dashboard', '/admin', '/admin/', '/sales/new'])('puts %s on the brand surface', (path) => {
    expect(pageColumnAt(path)).toHaveStyle({ backgroundColor: brandColors.surface });
  });

  it.each(['/admin/reports', '/inventory'])('keeps %s on the old transparent background', (path) => {
    const column = pageColumnAt(path);
    // jsdom computes `transparent` as rgba(0, 0, 0, 0).
    expect(column).toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' });
    expect(column).not.toHaveStyle({ backgroundColor: brandColors.surface });
  });
});
