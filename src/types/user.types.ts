// src/types/user.types.ts

// Role constants
export const UserRole = {
  APP_OWNER: 'app_owner',
  ACCOUNT_ADMIN: 'account_admin',
  WORKSPACE_MANAGER: 'workspace_manager',
  DEPARTMENT_HEAD: 'department_head',
  TEAM_LEAD: 'team_lead',
  TEAM_MEMBER: 'team_member'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

// Permission constants
export const Permission = {
  CREATE_ACCOUNT: 'create_account',
  DELETE_ACCOUNT: 'delete_account',
  VIEW_ALL_TENANTS: 'view_all_tenants',

  CREATE_WORKSPACE: 'create_workspace',
  INVITE_USERS: 'invite_users',
  VIEW_ACCOUNT_ANALYTICS: 'view_account_analytics',

  CREATE_DEPARTMENT: 'create_department',
  VIEW_WORKSPACE_INBOX: 'view_workspace_inbox',
  ASSIGN_USERS: 'assign_users',

  CREATE_TEAM: 'create_team',
  VIEW_DEPARTMENT_INBOX: 'view_department_inbox',
  ASSIGN_EMAILS: 'assign_emails',

  VIEW_TEAM_INBOX: 'view_team_inbox',
  MONITOR_PERFORMANCE: 'monitor_performance',

  VIEW_ASSIGNED_EMAILS: 'view_assigned_emails',
  RESPOND_TO_EMAILS: 'respond_to_emails',
  UPDATE_EMAIL_STATUS: 'update_email_status'
} as const;

export type Permission = typeof Permission[keyof typeof Permission];


// Hierarchy levels
export const HierarchyLevel = {
  APP_OWNER: 1,
  ACCOUNT_ADMIN: 2,
  WORKSPACE_MANAGER: 3,
  DEPARTMENT_HEAD: 4,
  TEAM_LEAD: 5,
  TEAM_MEMBER: 6
} as const;

export type HierarchyLevel =
  typeof HierarchyLevel[keyof typeof HierarchyLevel];


// Role to permission mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.APP_OWNER]: [
    Permission.CREATE_ACCOUNT,
    Permission.DELETE_ACCOUNT,
    Permission.VIEW_ALL_TENANTS
  ],
  [UserRole.ACCOUNT_ADMIN]: [
    Permission.CREATE_WORKSPACE,
    Permission.INVITE_USERS,
    Permission.VIEW_ACCOUNT_ANALYTICS
  ],
  [UserRole.WORKSPACE_MANAGER]: [
    Permission.CREATE_DEPARTMENT,
    Permission.VIEW_WORKSPACE_INBOX,
    Permission.ASSIGN_USERS
  ],
  [UserRole.DEPARTMENT_HEAD]: [
    Permission.CREATE_TEAM,
    Permission.VIEW_DEPARTMENT_INBOX,
    Permission.ASSIGN_EMAILS
  ],
  [UserRole.TEAM_LEAD]: [
    Permission.VIEW_TEAM_INBOX,
    Permission.MONITOR_PERFORMANCE
  ],
  [UserRole.TEAM_MEMBER]: [
    Permission.VIEW_ASSIGNED_EMAILS,
    Permission.RESPOND_TO_EMAILS,
    Permission.UPDATE_EMAIL_STATUS
  ]
};

// Add to src/types/user.types.ts
export interface Workspace {
  id: string;
  name: string;
  description: string;
  userCount: number;
  emailCount: number;
  createdAt: string;
  status: 'active' | 'inactive' | 'archived';
}

// Add to src/types/user.types.ts or create src/types/email.types.ts
export interface Email {
  id: string;
  subject: string;
  sender: {
    name: string;
    email: string;
  };
  preview: string;
  timestamp: string;
  isRead: boolean;
  isStarred: boolean;
  priority: 'high' | 'normal' | 'low';
  tags: string[];
  assignedTo?: string;
  status: 'unread' | 'in-progress' | 'resolved';
}

export interface Department {
  id: string;
  name: string;
  description: string;
  teamCount: number;
  userCount: number;
  emailCount: number;
  status: 'active' | 'inactive';
}

export interface RecentActivity {
  id: string;
  user: string;
  action: string;
  target: string;
  timestamp: string;
  type: 'assignment' | 'creation' | 'update' | 'completion';
}

export interface Team {
  id: string;
  name: string;
  departmentId: string;
  memberCount: number;
  leadId?: string;
}

// Add to src/types/user.types.ts or create src/types/tenant.types.ts
export interface TenantAccount {
  id: string;
  name: string;
  plan: 'enterprise' | 'business' | 'starter';
  userCount: number;
  workspaceCount: number;
  emailCount: number;
  status: 'active' | 'suspended' | 'trial';
  createdAt: string;
  lastActive: string;
  billingAmount: number;
}

export interface SystemMetric {
  name: string;
  value: number;
  change: number;
  icon: React.ReactNode;
  color: string;
}