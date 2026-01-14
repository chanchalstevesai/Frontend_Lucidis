// src/components/shared/PermissionGuard.tsx
import React, { type ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { UserRole, Permission } from '../../types/user.types';
import { EmptyState } from './EmptyState'; // Fixed import

interface PermissionGuardProps {
  children: ReactNode;
  requiredRole?: UserRole;
  requiredRoles?: UserRole[];
  requiredPermission?: Permission;
  requiredPermissions?: Permission[];
  fallback?: ReactNode;
  showEmptyState?: boolean;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  requiredRole,
  requiredRoles = [],
  requiredPermission,
  requiredPermissions = [],
  fallback = null,
  showEmptyState = true
}) => {
  const { 
    hasRole, 
    hasAnyRole, 
    hasPermission, 
    hasRequiredPermissions 
  } = useAuth();

  // Check role access
  let hasAccess = true;
  
  if (requiredRole) {
    hasAccess = hasAccess && hasRole(requiredRole);
  }
  
  if (requiredRoles.length > 0) {
    hasAccess = hasAccess && hasAnyRole(requiredRoles);
  }
  
  // Check permission access
  if (requiredPermission) {
    hasAccess = hasAccess && hasPermission(requiredPermission);
  }
  
  if (requiredPermissions.length > 0) {
    hasAccess = hasAccess && hasRequiredPermissions(requiredPermissions);
  }

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    if (showEmptyState) {
      return (
        <EmptyState
          title="Access Restricted"
          message="You don't have permission to view this content."
          icon="🚫"
        />
      );
    }
    
    return null;
  }

  return <>{children}</>;
};

export default PermissionGuard;