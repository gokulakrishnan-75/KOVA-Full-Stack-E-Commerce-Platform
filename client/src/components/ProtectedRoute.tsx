import { Link, Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from './Feedback';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: ReactNode;
  requireAdmin?: boolean;
}) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Checking your session..." className="py-24" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#18181B]">Access Restricted</h1>
        <p className="mt-2 text-sm text-[#71717A]">
          This area is reserved for authorized KOVA administrators.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-[#18181B] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#27272A]"
        >
          Return to Store
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
