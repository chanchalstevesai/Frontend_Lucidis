// src/services/departments.service.ts
import type { Department } from '../types/user.types';
import type { ApiResponse } from './accounts.service';
import api from './api';
// import { ApiResponse, PaginatedResponse, Department } from './types/api.types';

class DepartmentService {
  async createDepartment(
    workspaceId: string, 
    name: string, 
    slug: string
  ): Promise<ApiResponse<Department>> {
    const response = await api.post<ApiResponse<Department>>('/departments', {
      name,
      slug,
      workspaceId
    }, {
      params: { workspaceId },
      headers: { 'x-workspace-id': workspaceId }
    });
    return response.data;
  }
  
  async getAllDepartments(
    workspaceId: string, 
    page: number = 1, 
    limit: number = 10
  ): Promise<PaginatedResponse<Department>> {
    const response = await api.get<PaginatedResponse<Department>>('/departments', {
      params: { workspaceId, page, limit },
      headers: { 'x-workspace-id': workspaceId }
    });
    return response.data;
  }
  
  async getDepartmentById(
    departmentId: string, 
    workspaceId: string
  ): Promise<ApiResponse<Department>> {
    const response = await api.get<ApiResponse<Department>>(`/departments/${departmentId}`, {
      params: { workspaceId },
      headers: { 'x-workspace-id': workspaceId }
    });
    return response.data;
  }
  
  async updateDepartment(
    departmentId: string, 
    workspaceId: string,
    data: Partial<{ name: string; slug: string; status: string }>
  ): Promise<ApiResponse<Department>> {
    const response = await api.put<ApiResponse<Department>>(`/departments/${departmentId}`, data, {
      params: { workspaceId },
      headers: { 'x-workspace-id': workspaceId }
    });
    return response.data;
  }
  
  async deleteDepartment(
    departmentId: string, 
    workspaceId: string
  ): Promise<ApiResponse<void>> {
    const response = await api.delete<ApiResponse<void>>(`/departments/${departmentId}`, {
      params: { workspaceId },
      headers: { 'x-workspace-id': workspaceId }
    });
    return response.data;
  }
}

export const departmentService = new DepartmentService();