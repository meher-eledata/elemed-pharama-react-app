import { createContext, useContext } from 'react';

// Lets a page ask the app shell (DashboardLayout) to drop its content gutters
// and use the brand page surface, so a BrandPage band runs edge to edge under
// the top bar. The no-op default keeps pages working outside the layout.
export interface ShellPage {
  setBleed: (bleed: boolean) => void;
}

export const ShellPageContext = createContext<ShellPage>({ setBleed: () => {} });

export const useShellPage = (): ShellPage => useContext(ShellPageContext);
