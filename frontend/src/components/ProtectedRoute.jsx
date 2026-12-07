import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import NoAccess from '../pages/NoAccess.jsx';

// Waits for the Session check, sends guests to /login (remembering where they were going) and
// shows a clear "no access" page to people whose role does not fit.
export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="p-6 text-slate-500">Loading...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) return <NoAccess />;
  return children;
}
