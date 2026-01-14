// src/contexts/AuthContext.tsx
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  type ReactNode,
} from "react";
import { authService } from "../services/auth.service";
import type {
  User,
  AuthContextType,
  LoginResult,
  SwitchContextResult,
} from "../types/auth.types";
import type { Permission, UserRole } from "../types/user.types";
import { tokenService } from "../services/token.service";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth on mount
  useEffect(() => {
    void initializeAuth();
  }, []);

  // Helper function: Fetch current user from localStorage or API
  const fetchCurrentUser = async (): Promise<void> => {
    try {
      // Check localStorage first (after registration)
      const appOwnerStr = localStorage.getItem('appOwner');
      const userStr = localStorage.getItem('user');
      
      if (appOwnerStr) {
        const appOwner = JSON.parse(appOwnerStr);
        console.log('📱 Found appOwner in localStorage:', appOwner);
        setUser({
          ...appOwner,
          type: 'appOwner',
          roles: ['app_owner'],
          permissions: []
        });
        return; // Don't call API if we have localStorage data
      }
      
      if (userStr) {
        const user = JSON.parse(userStr);
        console.log('📱 Found user in localStorage:', user);
        setUser({
          ...user,
          type: 'user',
          roles: user.roles || [],
          permissions: user.permissions || []
        });
        return; // Don't call API if we have localStorage data
      }
      
      // If no localStorage data, try API
      console.log('📡 Calling getCurrentUser API...');
      const userData = await authService.getCurrentUser();
      
      // If API returns null/undefined, that's OK
      if (!userData) {
        console.log('No active session - user needs to login');
        return;
      }
      
      // Handle the response based on what fields it has
      if ('name' in userData && !('firstName' in userData)) {
        // App Owner
        setUser({
          ...userData,
          type: 'appOwner',
          roles: ['app_owner'],
          permissions: []
        });
        localStorage.setItem('appOwner', JSON.stringify(userData));
      } else {
        // Regular User
        setUser({
          ...userData,
          type: 'user',
          roles: (userData as any).roles || [],
          permissions: (userData as any).permissions || []
        });
        localStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (apiError) {
      console.log('API call failed - user needs to login');
      // This is normal for non-logged-in users
    }
  };

  const initializeAuth = async (): Promise<void> => {
    try {
      // Check localStorage for tokens first
      const token = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (!token || !refreshToken) {
        console.log('No tokens found in localStorage');
        setLoading(false);
        return;
      }
      
      // Verify token is not expired
      const decoded = tokenService.decodeToken(token);
      if (decoded && tokenService.isTokenExpired(token)) {
        console.log('Token expired, trying to refresh...');
        try {
          await tokenService.refreshToken();
          // After refresh, try to get user data
          await fetchCurrentUser();
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
          await logout(); // Clear invalid tokens
        }
      } else {
        // Token is valid, fetch current user
        await fetchCurrentUser();
      }
    } catch (err) {
      console.error('Auth initialization error:', err);
      setError('Failed to initialize authentication');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    setLoading(true);
    setError(null);

    try {
      // authService.login returns User directly
      const loggedInUser = await authService.login(email, password);
      setUser(loggedInUser);
      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Login failed";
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
      
      // Clear all auth data from localStorage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('appOwner');
    } catch (err) {
      console.error("Logout error:", err);
      setError("Failed to logout");
      throw err;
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
      // Service returns User directly
      const updatedUser = await authService.switchContext(accountId, workspaceId);
      setUser(updatedUser);
      return { success: true };
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to switch context";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const clearError = (): void => {
    setError(null);
  };

  // Helper methods
  const hasRole = (role: UserRole): boolean => {
    return user?.roles.includes(role) || false;
  };

  const hasAnyRole = (roles: UserRole[]): boolean => {
    return roles.some((role) => user?.roles.includes(role)) || false;
  };

  const hasAllRoles = (roles: UserRole[]): boolean => {
    return roles.every((role) => user?.roles.includes(role)) || false;
  };

  const hasPermission = (permission: Permission): boolean => {
    return user?.permissions.includes(permission) || false;
  };

  const getHierarchyLevel = (): User["hierarchy"] | null => {
    return user?.hierarchy || null;
  };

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

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};