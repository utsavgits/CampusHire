import { Navigate, Outlet } from 'react-router-dom';

import Loader from './Loader';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles }) {
  const { initializing, isAuthenticated, user, roleHome } = useAuth();

  if (initializing) return <Loader full text="Verifying your session" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome[user.role] || '/login'} replace />;
  }

  return <Outlet />;
}