
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_HOME } from '../roles.js';

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="center-screen">Loading Smart Hire...</div>;
  }

  if (!user) {
    return (
      <Navigate
        to={`/login?role=${role}`}
        replace
        state={{ from: location }}
      />
    );
  }

  if (user.role !== role) {
    return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  }

  return children;
}
