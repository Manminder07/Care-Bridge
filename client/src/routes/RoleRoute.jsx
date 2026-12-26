import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';

export default function RoleRoute({ allow }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner label="Verifying access..." />;
  const roles = Array.isArray(allow) ? allow : [allow];
  return user && roles.includes(user.role) ? <Outlet /> : <Navigate to="/" replace />;
}
