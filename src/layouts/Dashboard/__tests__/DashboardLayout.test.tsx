import React from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '..';
import { BrandPage } from '../../../components/Common';
import { brandColors } from '../../../theme/brandTokens';

jest.mock('../../../components/SideBar/SideBar', () => ({ Sidebar: () => null }));
jest.mock('../../../components/TopBar/TopBar', () => ({ TopBar: () => null }));

let goTo: (path: string) => void = () => {};
const Nav = () => {
  goTo = useNavigate();
  return null;
};

const renderAt = (url: string) =>
  render(
    <Provider store={configureStore({ reducer: { auth: (s = { user: null }) => s } })}>
      <MemoryRouter initialEntries={[url]}>
        <Nav />
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/plain" element={<p>Plain page</p>} />
            <Route path="/brand" element={<BrandPage title="Welcome A B"><p>Brand content</p></BrandPage>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );

// jsdom ignores media queries, so the responsive side gutters are checked live;
// here the top gutter stands in for them.
describe('DashboardLayout gutters and bleed', () => {
  it('keeps the page gutters in main for an ordinary page', () => {
    renderAt('/plain');
    expect(screen.getByRole('main')).toHaveStyle({ marginTop: '20px' });
    expect(screen.getByRole('main')).not.toHaveStyle({ backgroundColor: brandColors.surface });
  });

  it('drops the gutters and uses the brand surface while a BrandPage is shown, then restores them', () => {
    renderAt('/brand');
    const main = screen.getByRole('main');
    expect(screen.getByRole('heading', { level: 1, name: 'Welcome A B' })).toBeInTheDocument();
    expect(main).toHaveStyle({ padding: '0px', backgroundColor: brandColors.surface });
    expect(main).not.toHaveStyle({ marginTop: '20px' });

    act(() => goTo('/plain'));
    expect(screen.getByText('Plain page')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveStyle({ marginTop: '20px' });
  });
});
