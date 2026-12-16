import React from 'react';
import { render, act, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { authSlice } from '../../redux/slices/authSlice';
import { useIdleLogout, useIdleLogoutTimer } from '../useIdleLogout';

const mockLogoutRequest = jest.fn();
jest.mock('../../redux/slices/activityApi', () => ({
  useLogoutMutation: () => [mockLogoutRequest],
}));

const KEY = 'pharma_last_activity';
const NOTICE = 'pharma_idle_logout';
const MIN = 60_000;

const Probe: React.FC<{ hook: () => void }> = ({ hook }) => {
  hook();
  return null;
};

const renderHookWithStore = (hook: () => void = useIdleLogoutTimer) => {
  const store = configureStore({
    reducer: { auth: authSlice.reducer },
    preloadedState: {
      auth: { token: 't0k', user: { id: 1, username: 'u', email: '', first_name: '', last_name: '' }, isAuthenticated: true },
    },
  });
  const view = render(
    <Provider store={store}>
      <Probe hook={hook} />
    </Provider>
  );
  return Object.assign(store, { unmount: view.unmount });
};

const advance = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

describe('useIdleLogoutTimer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-16T09:00:00'));
    localStorage.clear();
    sessionStorage.clear();
    mockLogoutRequest.mockReset();
    mockLogoutRequest.mockReturnValue({ unwrap: () => Promise.resolve({ message: 'Logged out' }) });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('useIdleLogout is a literal no-op while IDLE_LOGOUT_ENABLED is false: no storage writes, no logout', async () => {
    expect(useIdleLogout).not.toBe(useIdleLogoutTimer);
    const addListener = jest.spyOn(window, 'addEventListener');
    const store = renderHookWithStore(useIdleLogout);

    await advance(60 * MIN);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(mockLogoutRequest).not.toHaveBeenCalled();
    expect(addListener.mock.calls.filter(([type]) => type === 'mousemove')).toHaveLength(0);
    addListener.mockRestore();
  });

  it('logs out after 15 minutes of no use, calls POST /logout, and leaves the one-time notice flag', async () => {
    const store = renderHookWithStore();
    expect(localStorage.getItem(KEY)).toBe(String(Date.now()));
    const setItem = jest.spyOn(Storage.prototype, 'setItem');

    await advance(14 * MIN);
    expect(store.getState().auth.isAuthenticated).toBe(true);

    await advance(1 * MIN);
    // The leader marks the clock as expired so other tabs follow without their own request.
    expect(setItem).toHaveBeenCalledWith(KEY, 'idle');
    setItem.mockRestore();
    expect(mockLogoutRequest).toHaveBeenCalledTimes(1);
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(sessionStorage.getItem(NOTICE)).toBe('1');
  });

  it('activity resets the clock, with writes throttled', async () => {
    const store = renderHookWithStore();
    const setItem = jest.spyOn(Storage.prototype, 'setItem');

    await advance(10 * MIN);
    fireEvent.mouseMove(window);
    fireEvent.keyDown(window);
    fireEvent.scroll(window);
    expect(setItem.mock.calls.filter(([k]) => k === KEY)).toHaveLength(1);
    setItem.mockRestore();

    await advance(10 * MIN);
    expect(store.getState().auth.isAuthenticated).toBe(true);

    await advance(6 * MIN);
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('shares activity across tabs through localStorage', async () => {
    const store = renderHookWithStore();
    await advance(14 * MIN);
    localStorage.setItem(KEY, String(Date.now())); // another tab was used just now
    await advance(10 * MIN);
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it('logs out at once when the stored activity is already stale (tab reopened after a break)', async () => {
    localStorage.setItem(KEY, String(Date.now() - 20 * MIN));
    const store = renderHookWithStore();
    await advance(0);
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(sessionStorage.getItem(NOTICE)).toBe('1');
  });

  it('follows a logout in another tab (key removed) without the idle notice or a second server call', async () => {
    const store = renderHookWithStore();
    localStorage.removeItem(KEY);
    await advance(15_000);
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(sessionStorage.getItem(NOTICE)).toBeNull();
    expect(mockLogoutRequest).not.toHaveBeenCalled();
  });

  it('never waits more than 3 seconds for a slow logout request', async () => {
    mockLogoutRequest.mockReturnValue({ unwrap: () => new Promise(() => undefined) });
    const store = renderHookWithStore();
    await advance(15 * MIN);
    expect(store.getState().auth.isAuthenticated).toBe(true);
    await advance(3_000);
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('still logs out when the logout request fails', async () => {
    mockLogoutRequest.mockReturnValue({ unwrap: () => Promise.reject(new Error('offline')) });
    const store = renderHookWithStore();
    await advance(15 * MIN);
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('checks again when the tab becomes visible', async () => {
    const store = renderHookWithStore();
    localStorage.setItem(KEY, String(Date.now() - 16 * MIN));
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('follows another tab at once through the storage event (key removed): no notice, no server call', async () => {
    const store = renderHookWithStore();
    localStorage.removeItem(KEY);
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: null }));
    });
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(sessionStorage.getItem(NOTICE)).toBeNull();
    expect(mockLogoutRequest).not.toHaveBeenCalled();
  });

  it('follows another tab that idled out (marker) with the notice but without a second POST /logout', async () => {
    const store = renderHookWithStore();
    localStorage.setItem(KEY, 'idle');
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: 'idle' }));
    });
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(sessionStorage.getItem(NOTICE)).toBe('1');
    expect(mockLogoutRequest).not.toHaveBeenCalled();
  });

  it('ignores storage events for other keys', async () => {
    const store = renderHookWithStore();
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'pharma_sales_cart', newValue: 'x' }));
    });
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it('removes every listener and the interval on unmount', async () => {
    const removeWindow = jest.spyOn(window, 'removeEventListener');
    const removeDocument = jest.spyOn(document, 'removeEventListener');
    const store = renderHookWithStore();
    store.unmount();

    const removed = removeWindow.mock.calls.map(([type]) => type);
    ['storage', 'mousedown', 'mousemove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((type) =>
      expect(removed).toContain(type)
    );
    expect(removeDocument.mock.calls.map(([type]) => type)).toContain('visibilitychange');
    removeWindow.mockRestore();
    removeDocument.mockRestore();

    expect(jest.getTimerCount()).toBe(0);
    await advance(60 * MIN);
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(mockLogoutRequest).not.toHaveBeenCalled();
  });
});
