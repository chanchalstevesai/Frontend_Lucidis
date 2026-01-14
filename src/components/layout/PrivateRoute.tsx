// src/components/layout/PrivateRoute.tsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Permission, UserRole } from '../../types/user.types';

interface PrivateRouteProps {
  children?: React.ReactNode;
  requiredRoles?: UserRole[];
  requiredPermissions?: Permission[];
  redirectTo?: string;              // Where to send unauthenticated users
  unauthorizedRedirect?: string;    // Where to send users without access
}

export const PrivateRoute: React.FC<PrivateRouteProps> = ({
  children,
  requiredRoles = [],
  requiredPermissions = [],
  redirectTo = '/login',
  unauthorizedRedirect = '/unauthorized',
}) => {
  const { isAuthenticated, loading, hasAnyRole, hasRequiredPermissions } = useAuth();
  const location = useLocation();

  // Show loading spinner while auth info is loading
  if (loading) return <LoadingSpinner fullScreen />;

  // Redirect unauthenticated users
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check access based on roles & permissions
  const hasAccess =
    (requiredRoles.length === 0 || hasAnyRole(requiredRoles)) &&
    (requiredPermissions.length === 0 || hasRequiredPermissions(requiredPermissions));

  if (!hasAccess) {
    return <Navigate to={unauthorizedRedirect} replace />;
  }

  // Render protected content
  return children ? <>{children}</> : <Outlet />;
};
