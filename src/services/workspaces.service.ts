// src/services/workspaces.service.ts
import type { Workspace } from '../types/user.types';
import type { ApiResponse } from './accounts.service';
import api from './api';
// import { ApiResponse, PaginatedResponse, Workspace } from './types/api.types';

class WorkspaceService {
  async createWorkspace(
    accountId: string, 
    name: string, 
    slug: string
  ): Promise<ApiResponse<Workspace>> {
    const response = await api.post<ApiResponse<Workspace>>('/workspaces', {
      name,
      slug,
      accountId
    }, {
      params: { accountId },
      headers: { 'x-account-id': accountId }
    });
    return response.data;
  }
  
  async getAllWorkspaces(
    accountId: string, 
    page: number = 1, 
    limit: number = 10
  ): Promise<PaginatedResponse<Workspace>> {
    const response = await api.get<PaginatedResponse<Workspace>>('/workspaces', {
      params: { accountId, page, limit },
      headers: { 'x-account-id': accountId }
    });
    return response.data;
  }
  
  async getWorkspaceById(
    workspaceId: string, 
    accountId: string
  ): Promise<ApiResponse<Workspace>> {
    const response = await api.get<ApiResponse<Workspace>>(`/workspaces/${workspaceId}`, {
      params: { accountId },
      headers: { 'x-account-id': accountId }
    });
    return response.data;
  }
  
  async updateWorkspace(
    workspaceId: string, 
    accountId: string,
    data: Partial<{ name: string; slug: string; status: string }>
  ): Promise<ApiResponse<Workspace>> {
    const response = await api.put<ApiResponse<Workspace>>(`/workspaces/${workspaceId}`, data, {
      params: { accountId },
      headers: { 'x-account-id': accountId }
    });
    return response.data;
  }
  
  async deleteWorkspace(
    workspaceId: string, 
    accountId: string
  ): Promise<ApiResponse<void>> {
    const response = await api.delete<ApiResponse<void>>(`/workspaces/${workspaceId}`, {
      params: { accountId },
      headers: { 'x-account-id': accountId }
    });
    return response.data;
  }
  
  async getWorkspaceStats(
    workspaceId: string, 
    accountId: string
  ): Promise<ApiResponse<any>> {
    const response = await api.get<ApiResponse<any>>(`/workspaces/${workspaceId}/stats`, {
      params: { accountId },
      headers: { 'x-account-id': accountId }
    });
    return response.data;
  }
  
  async inviteUserToWorkspace(
    workspaceId: string,
    accountId: string,
    email: string,
    role: string
  ): Promise<ApiResponse<void>> {
    const response = await api.post<ApiResponse<void>>(`/workspaces/${workspaceId}/invite`, {
      email,
      role
    }, {
      params: { accountId },
      headers: { 'x-account-id': accountId }
    });
    return response.data;
  }
}

export const workspaceService = new WorkspaceService();