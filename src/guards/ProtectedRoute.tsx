import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { useIdleLogout } from '../hooks/useIdleLogout';

/**
 * Protected Route Component
 * Redirects to login if user is not authenticated, and runs the idle-logout timer
 * (a no-op unless IDLE_LOGOUT_ENABLED) for every authenticated page.
 */
export const ProtectedRoute = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  useIdleLogout();

  if (!isAuthenticated) {
    // Redirect to login if not authenticated
    return <Navigate to="/" replace />;
  }

  // If authenticated, render the child routes
  return <Outlet />;
};
