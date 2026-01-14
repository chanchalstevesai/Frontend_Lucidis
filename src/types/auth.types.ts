// src/types/auth.types.ts

// Hierarchy types
export interface Hierarchy {
  appOwnerId?: string;
  accountId?: string;
  accountName?: string;
  workspaceId?: string;
  workspaceName?: string;
  departmentId?: string;
  departmentName?: string;
  teamId?: string;
  teamName?: string;
}

// User type
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  hierarchy: Hierarchy;
  roles: string[];
  permissions: string[];
  tenant: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Raw login response from API
export interface LoginResponse {
  success: boolean;
  data: {
    user?: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      phone?: string;
    };
    appOwner?: {
      id: string;
      email: string;
      name: string;
    };
    tokens: {
      accessToken: string;
      refreshToken: string;
    };
  };
  message: string;
}

// Auth context type
import { UserRole, Permission } from './user.types';

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  switchContext: (accountId: string, workspaceId?: string) => Promise<SwitchContextResult>;
  clearError: () => void;
  isAuthenticated: boolean;
  hasRole: (role: UserRole) => boolean;
  hasAnyRole: (roles: UserRole[]) => boolean;
  hasAllRoles: (roles: UserRole[]) => boolean;
  hasPermission: (permission: Permission) => boolean;

  getHierarchyLevel: () => Hierarchy | null;
}


// Result types
export interface LoginResult {
  success: boolean;
  error?: string;
}

export interface SwitchContextResult {
  success: boolean;
  error?: string;
}

// JWT payload
export interface JWTPayload {
  userId: string;
  email: string;
  hierarchy: Hierarchy;
  roles: string[];
  permissions: string[];
  tenant: string;
  iat: number;
  exp: number;
}