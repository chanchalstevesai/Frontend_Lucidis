// src/services/users.service.ts
import type { User } from '../types/auth.types';
import type { ApiResponse } from './accounts.service';
import api from './api';
// import { ApiResponse, PaginatedResponse, User } from './types/api.types';

class UsersService {
  async getAllUsers(
    accountId?: string,
    workspaceId?: string,
    departmentId?: string,
    teamId?: string,
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<User>> {
    const params: any = { page, limit };
    
    if (accountId) params.accountId = accountId;
    if (workspaceId) params.workspaceId = workspaceId;
    if (departmentId) params.departmentId = departmentId;
    if (teamId) params.teamId = teamId;
    
    const response = await api.get<PaginatedResponse<User>>('/users', { params });
    return response.data;
  }
  
  async getUserById(userId: string): Promise<ApiResponse<User>> {
    const response = await api.get<ApiResponse<User>>(`/users/${userId}`);
    return response.data;
  }
  
  async updateUser(
    userId: string,
    data: Partial<{
      firstName: string;
      lastName: string;
      phone: string;
      roles: string[];
      isActive: boolean;
    }>
  ): Promise<ApiResponse<User>> {
    const response = await api.put<ApiResponse<User>>(`/users/${userId}`, data);
    return response.data;
  }
  
  async deactivateUser(userId: string): Promise<ApiResponse<void>> {
    const response = await api.put<ApiResponse<void>>(`/users/${userId}/deactivate`);
    return response.data;
  }
  
  async activateUser(userId: string): Promise<ApiResponse<void>> {
    const response = await api.put<ApiResponse<void>>(`/users/${userId}/activate`);
    return response.data;
  }
  
  async assignUserToTeam(
    userId: string,
    teamId: string,
    role: string
  ): Promise<ApiResponse<void>> {
    const response = await api.post<ApiResponse<void>>(`/users/${userId}/teams/${teamId}/assign`, {
      role
    });
    return response.data;
  }
  
  async removeUserFromTeam(
    userId: string,
    teamId: string
  ): Promise<ApiResponse<void>> {
    const response = await api.delete<ApiResponse<void>>(`/users/${userId}/teams/${teamId}`);
    return response.data;
  }
  
  async getUserActivity(
    userId: string,
    startDate?: string,
    endDate?: string
  ): Promise<ApiResponse<any>> {
    const response = await api.get<ApiResponse<any>>(`/users/${userId}/activity`, {
      params: { startDate, endDate }
    });
    return response.data;
  }
}

export const usersService = new UsersService();