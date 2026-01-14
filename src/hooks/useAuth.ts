// src/hooks/useAuth.ts
import { useAuth as useBaseAuth } from '../contexts/AuthContext';
import { UserRole, Permission, HierarchyLevel, ROLE_PERMISSIONS } from '../types/user.types';
// import { Hierarchy } from '../types/auth.types';

export const useAuth = () => {
  const auth = useBaseAuth();
  
  // Type-safe role checkers
  const isAppOwner = (): boolean => auth.hasRole(UserRole.APP_OWNER);
  const isAccountAdmin = (): boolean => auth.hasRole(UserRole.ACCOUNT_ADMIN);
  const isWorkspaceManager = (): boolean => auth.hasRole(UserRole.WORKSPACE_MANAGER);
  const isDepartmentHead = (): boolean => auth.hasRole(UserRole.DEPARTMENT_HEAD);
  const isTeamLead = (): boolean => auth.hasRole(UserRole.TEAM_LEAD);
  const isTeamMember = (): boolean => auth.hasRole(UserRole.TEAM_MEMBER);

  // Type-safe permission checkers
  const canCreateAccount = (): boolean => auth.hasPermission(Permission.CREATE_ACCOUNT);
  const canCreateWorkspace = (): boolean => auth.hasPermission(Permission.CREATE_WORKSPACE);
  const canInviteUsers = (): boolean => auth.hasPermission(Permission.INVITE_USERS);
  const canViewWorkspaceInbox = (): boolean => auth.hasPermission(Permission.VIEW_WORKSPACE_INBOX);
  const canAssignEmails = (): boolean => auth.hasPermission(Permission.ASSIGN_EMAILS);
  
  // Get current hierarchy with proper typing
  const getCurrentHierarchy = (): {
    account: { id: string; name: string } | null;
    workspace: { id: string; name: string } | null;
    department: { id: string; name: string } | null;
    team: { id: string; name: string } | null;
  } => {
    const hierarchy = auth.getHierarchyLevel();
    
    if (!hierarchy) {
      return {
        account: null,
        workspace: null,
        department: null,
        team: null
      };
    }
    
    return {
      account: hierarchy.accountId ? {
        id: hierarchy.accountId,
        name: hierarchy.accountName || 'Unknown Account'
      } : null,
      workspace: hierarchy.workspaceId ? {
        id: hierarchy.workspaceId,
        name: hierarchy.workspaceName || 'Unknown Workspace'
      } : null,
      department: hierarchy.departmentId ? {
        id: hierarchy.departmentId,
        name: hierarchy.departmentName || 'Unknown Department'
      } : null,
      team: hierarchy.teamId ? {
        id: hierarchy.teamId,
        name: hierarchy.teamName || 'Unknown Team'
      } : null
    };
  };

  // Determine dashboard type based on highest role
  const getDashboardType = (): string | null => {
    if (isAppOwner()) return 'app-owner';
    if (isAccountAdmin()) return 'account-admin';
    if (isWorkspaceManager()) return 'workspace-manager';
    if (isDepartmentHead()) return 'department-head';
    if (isTeamLead()) return 'team-lead';
    if (isTeamMember()) return 'team-member';
    return null;
  };

  // Get dashboard redirect path
  const getDashboardPath = (): string => {
    const dashboardType = getDashboardType();
    const hierarchy = getCurrentHierarchy();
    
    switch (dashboardType) {
      case 'app-owner':
        return '/dashboard/app-owner';
        
      case 'account-admin':
        if (!hierarchy.account?.id) return '/dashboard';
        return `/dashboard/account/${hierarchy.account.id}`;
        
      case 'workspace-manager':
        if (!hierarchy.workspace?.id) return '/dashboard';
        return `/dashboard/workspace/${hierarchy.workspace.id}`;
        
      case 'department-head':
        if (!hierarchy.department?.id) return '/dashboard';
        return `/dashboard/department/${hierarchy.department.id}`;
        
      case 'team-lead':
        if (!hierarchy.team?.id) return '/dashboard';
        return `/dashboard/team/${hierarchy.team.id}`;
        
      case 'team-member':
        if (!hierarchy.team?.id) return '/dashboard';
        return `/dashboard/user/${hierarchy.team.id}`;
        
      default:
        return '/dashboard';
    }
  };

  // Check if user can access a specific resource
 const canAccessResource = (
  resourceType: 'account' | 'workspace' | 'department' | 'team',
  resourceId: string
): boolean => {
  const hierarchy = getCurrentHierarchy();

  switch (resourceType) {
    case 'account':
      return Boolean(hierarchy.account?.id === resourceId || isAppOwner());

    case 'workspace':
      return Boolean(
        hierarchy.workspace?.id === resourceId ||
        (hierarchy.account?.id && isAccountAdmin())
      );

    case 'department':
      return Boolean(
        hierarchy.department?.id === resourceId ||
        (hierarchy.workspace?.id && isWorkspaceManager())
      );

    case 'team':
      return Boolean(
        hierarchy.team?.id === resourceId ||
        (hierarchy.department?.id && isDepartmentHead())
      );

    default:
      return false;
  }
};


  // Get user's highest role level
const getHighestRoleLevel = (): number => {
  const roles = auth.user?.roles || [];

  return roles.reduce((minLevel, role) => {
    const level = ROLE_HIERARCHY_LEVEL[role as UserRole] ?? Infinity;
    return Math.min(minLevel, level);
  }, Infinity);
};


  // Check if user has all required permissions for an action
  const hasRequiredPermissions = (requiredPermissions: Permission[]): boolean => {
    return requiredPermissions.every(permission => 
      auth.hasPermission(permission)
    );
  };

const ROLE_HIERARCHY_LEVEL: Record<UserRole, number> = {
  [UserRole.APP_OWNER]: HierarchyLevel.APP_OWNER,
  [UserRole.ACCOUNT_ADMIN]: HierarchyLevel.ACCOUNT_ADMIN,
  [UserRole.WORKSPACE_MANAGER]: HierarchyLevel.WORKSPACE_MANAGER,
  [UserRole.DEPARTMENT_HEAD]: HierarchyLevel.DEPARTMENT_HEAD,
  [UserRole.TEAM_LEAD]: HierarchyLevel.TEAM_LEAD,
  [UserRole.TEAM_MEMBER]: HierarchyLevel.TEAM_MEMBER
};


  // Get all permissions for current user's roles
  const getAllUserPermissions = (): Permission[] => {
    const roles = auth.user?.roles || [];
    const permissions: Set<Permission> = new Set();
    
  roles.forEach(role => {
  if (role in ROLE_PERMISSIONS) {
    ROLE_PERMISSIONS[role as UserRole]
      .forEach(permission => permissions.add(permission));
  }
});

    
    return Array.from(permissions);
  };

  return {
    ...auth,
    // Role checkers
    isAppOwner,
    isAccountAdmin,
    isWorkspaceManager,
    isDepartmentHead,
    isTeamLead,
    isTeamMember,
    
    // Permission checkers
    canCreateAccount,
    canCreateWorkspace,
    canInviteUsers,
    canViewWorkspaceInbox,
    canAssignEmails,
    
    // Hierarchy helpers
    getCurrentHierarchy,
    getDashboardType,
    getDashboardPath,
    canAccessResource,
    getHighestRoleLevel,
    
    // Permission helpers
    hasRequiredPermissions,
    getAllUserPermissions,
    
    // Constants for easy access
    UserRole,
    Permission,
    HierarchyLevel
  };
};