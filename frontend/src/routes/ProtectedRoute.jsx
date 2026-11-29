import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Loading } from '../components/ui/States.jsx';

export default function ProtectedRoute({ roles, children }) {
  const { status, admin } = useAuth();
  const location = useLocation();
  if (status === 'checking') return <div className="login-page"><Loading label="Checking your session…" /></div>;
  if (status !== 'authenticated') return <Navigate to="/admin/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(admin.role)) {
    return (
      <div className="state state--error" role="alert" style={{ margin: '2rem' }}>
        <h3>Access restricted</h3>
        <p>Your role ({admin.role}) does not have permission to view this page.</p>
      </div>
    );
  }
  return children;
}
