import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-800">
        <div className="text-teal-400 animate-pulse">Loading...</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (allowedRoles.length && !allowedRoles.includes(user.role)) {
    const to = user.role === 'admin' ? '/admin' : user.role === 'teamlead' ? '/teamlead' : '/dashboard';
    return <Navigate to={to} replace />;
  }
  return children;
}
