import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { FullPageSpinner } from '../common/Spinner';

export function RoleRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <FullPageSpinner />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME_ROUTES[user.role] || '/'} replace />;
  }

  return <Outlet />;
}
