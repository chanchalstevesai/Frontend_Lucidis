// src/contexts/AuthContext.tsx
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  type ReactNode,
} from 'react';
import { authService } from '../services/auth.service';
import type {
  User,
  AuthContextType,
  LoginResult,
  SwitchContextResult,
} from '../types/auth.types';
import type { Permission, UserRole } from '../types/user.types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeAuth = async (): Promise<void> => {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch {
      // No active session
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    setLoading(true);
    setError(null);

    try {
      const loggedInUser = await authService.login(email, password);
      setUser(loggedInUser);
      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Login failed';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setLoading(true);

    try {
      await authService.logout();
      setUser(null);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const switchContext = async (
    accountId: string,
    workspaceId?: string
  ): Promise<SwitchContextResult> => {
    setLoading(true);
    setError(null);

    try {
      const updatedUser = await authService.switchContext(accountId, workspaceId);
      setUser(updatedUser);
      return { success: true };
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to switch context';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const clearError = (): void => {
    setError(null);
  };

  const hasRole = (role: UserRole): boolean => user?.roles.includes(role) || false;
  const hasAnyRole = (roles: UserRole[]): boolean =>
    roles.some((role) => user?.roles.includes(role)) || false;
  const hasAllRoles = (roles: UserRole[]): boolean =>
    roles.every((role) => user?.roles.includes(role)) || false;

  const hasPermission = (permission: Permission): boolean =>
    user?.permissions.includes(permission) || false;

  const getHierarchyLevel = (): User['hierarchy'] | null => user?.hierarchy || null;

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    logout,
    switchContext,
    clearError,
    isAuthenticated: !!user,
    hasRole,
    hasAnyRole,
    hasAllRoles,
    hasPermission,
    getHierarchyLevel,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

