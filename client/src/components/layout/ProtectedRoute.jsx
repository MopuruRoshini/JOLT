import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { JoltLogoMark } from '../../assets/KineticArtwork';
import BackgroundCanvas from './BackgroundCanvas';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6">
        <BackgroundCanvas />
        <div className="relative z-10 rounded-3xl lavender-glass px-8 py-6 flex items-center gap-4">
          <JoltLogoMark className="w-10 h-10 animate-pulse" />
          <p className="text-sm font-medium text-[#FFE0E9]">
            Restoring your JOLT studio session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
