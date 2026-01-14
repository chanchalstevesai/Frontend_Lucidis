// src/services/auth.service.ts
import type { LoginResponse, User } from '../types/auth.types';
import api from './api';
import { tokenService } from './token.service';
import { UserRole, Permission } from '../types/user.types';
import type { ApiResponse } from './accounts.service';

class AuthService {
  async login(email: string, password: string): Promise<User> {
    const response = await api.post<LoginResponse>('/auth/login', {
      email,
      password
    });

    const apiResponse = response.data;
    const { user: apiUser, appOwner, tokens } = apiResponse.data;

    // Determine source for core identity
    const id = apiUser?.id ?? appOwner?.id ?? '';
    const emailFromApi = apiUser?.email ?? appOwner?.email ?? email;
    const displayName =
      (apiUser ? `${apiUser.firstName} ${apiUser.lastName}`.trim() : appOwner?.name) ||
      emailFromApi;

    // Basic role mapping: treat appOwner login as APP_OWNER, others as TEAM_MEMBER for now
    const roles: string[] = appOwner
      ? [UserRole.APP_OWNER]
      : [UserRole.TEAM_MEMBER];

    const permissions: string[] = appOwner
      ? [Permission.VIEW_ALL_TENANTS]
      : [Permission.VIEW_ASSIGNED_EMAILS];

    const mappedUser: User = {
      id,
      email: emailFromApi,
      name: displayName,
      avatar: undefined,
      hierarchy: {},
      roles,
      permissions,
      tenant: '',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    tokenService.setToken(tokens.accessToken);
    tokenService.setRefreshToken(tokens.refreshToken);
    localStorage.setItem('user', JSON.stringify(mappedUser));

    return mappedUser;
  }

  async logout(): Promise<void> {
    try {
      const refreshToken = tokenService.getRefreshToken();
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } catch {
      // ignore
    } finally {
      tokenService.clearTokens();
      localStorage.removeItem('user');
    }
  }

  async refreshToken(): Promise<string> {
    const refreshToken = tokenService.getRefreshToken();
    if (!refreshToken) throw new Error('No refresh token');

    const response = await api.post<{
      success: boolean;
      data: {
        tokens: {
          accessToken: string;
          refreshToken: string;
        };
      };
    }>('/auth/refresh-token', { refreshToken });

    const { accessToken, refreshToken: newRefreshToken } = response.data.data.tokens;

    tokenService.setToken(accessToken);
    tokenService.setRefreshToken(newRefreshToken);

    return accessToken;
  }

// In src/services/auth.service.ts

async getCurrentUser(): Promise<User | AppOwner | null> {
  try {
    const response = await api.get<ApiResponse<User | AppOwner>>('/auth/me');
    
    if (response.data.success) {
      return response.data.data; // Direct user/appOwner object
    }
    
    return null;
  } catch (error) {
    console.error('Failed to get current user:', error);
    return null;
  }
}

  async switchContext(accountId: string, workspaceId?: string): Promise<User> {
    // Note: This endpoint may not exist in the backend yet
    // If it does, it should return the same structure as login
    const response = await api.post<LoginResponse>('/auth/switch-context', {
      accountId,
      workspaceId
    });

    const apiResponse = response.data;
    const { user: apiUser, appOwner, tokens } = apiResponse.data;

    // Map backend user shape to our internal User type (same as login)
    const id = apiUser?.id ?? appOwner?.id ?? '';
    const emailFromApi = apiUser?.email ?? appOwner?.email ?? '';
    const displayName =
      (apiUser ? `${apiUser.firstName} ${apiUser.lastName}`.trim() : appOwner?.name) ||
      emailFromApi;

    const roles: string[] = appOwner
      ? [UserRole.APP_OWNER]
      : [UserRole.TEAM_MEMBER];

    const permissions: string[] = appOwner
      ? [Permission.VIEW_ALL_TENANTS]
      : [Permission.VIEW_ASSIGNED_EMAILS];

    const mappedUser: User = {
      id,
      email: emailFromApi,
      name: displayName,
      avatar: undefined,
      hierarchy: {},
      roles,
      permissions,
      tenant: '',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    tokenService.setToken(tokens.accessToken);
    tokenService.setRefreshToken(tokens.refreshToken);
    localStorage.setItem('user', JSON.stringify(mappedUser));

    return mappedUser;
  }

  async validateToken(): Promise<boolean> {
    try {
      await api.get('/auth/validate');
      return true;
    } catch {
      return false;
    }
  }

  async registerAppOwner(
    email: string, 
    password: string, 
    name: string
  ): Promise<ApiResponse<{
    appOwner: any;
    tokens: TokenResponse;
  }>> {
    const response = await api.post<ApiResponse<{
      appOwner: any;
      tokens: TokenResponse;
    }>>('/auth/register/app-owner', {
      email,
      password,
      name
    });
    
    const { data } = response.data;
    
    // Store tokens
    tokenService.setToken(data.tokens.accessToken);
    tokenService.setRefreshToken(data.tokens.refreshToken);
    
    // Store app owner data
    localStorage.setItem('appOwner', JSON.stringify(data.appOwner));
    localStorage.removeItem('user'); // Clean up
    
    return response.data;
  }
  
  async registerUser(
    email: string, 
    password: string, 
    firstName: string, 
    lastName: string, 
    phone?: string
  ): Promise<ApiResponse<{
    user: any;
    tokens: TokenResponse;
  }>> {
    const response = await api.post<ApiResponse<{
      user: any;
      tokens: TokenResponse;
    }>>('/auth/register/user', {
      email,
      password,
      firstName,
      lastName,
      phone
    });
    
    const { data } = response.data;
    
    // Store tokens
    tokenService.setToken(data.tokens.accessToken);
    tokenService.setRefreshToken(data.tokens.refreshToken);
    
    // Store user data
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.removeItem('appOwner'); // Clean up
    
    return response.data;
  }
  

}



export const authService = new AuthService();
