// src/services/teams.service.ts
import type { Team } from '../types/user.types';
import type { ApiResponse } from './accounts.service';
import api from './api';
// import { ApiResponse, PaginatedResponse, Team } from './types/api.types';

class TeamService {
  async createTeam(
    departmentId: string, 
    name: string, 
    slug: string
  ): Promise<ApiResponse<Team>> {
    const response = await api.post<ApiResponse<Team>>('/teams', {
      name,
      slug,
      departmentId
    }, {
      params: { departmentId }
    });
    return response.data;
  }
  
  async getAllTeams(
    departmentId: string, 
    page: number = 1, 
    limit: number = 10
  ): Promise<PaginatedResponse<Team>> {
    const response = await api.get<PaginatedResponse<Team>>('/teams', {
      params: { departmentId, page, limit }
    });
    return response.data;
  }
  
  async getTeamById(
    teamId: string, 
    departmentId: string
  ): Promise<ApiResponse<Team>> {
    const response = await api.get<ApiResponse<Team>>(`/teams/${teamId}`, {
      params: { departmentId }
    });
    return response.data;
  }
  
  async updateTeam(
    teamId: string, 
    departmentId: string,
    data: Partial<{ name: string; slug: string; status: string }>
  ): Promise<ApiResponse<Team>> {
    const response = await api.put<ApiResponse<Team>>(`/teams/${teamId}`, data, {
      params: { departmentId }
    });
    return response.data;
  }
  
  async deleteTeam(
    teamId: string, 
    departmentId: string
  ): Promise<ApiResponse<void>> {
    const response = await api.delete<ApiResponse<void>>(`/teams/${teamId}`, {
      params: { departmentId }
    });
    return response.data;
  }
  
  async inviteUserToTeam(
    teamId: string, 
    email: string, 
    role: 'MEMBER' | 'LEAD'
  ): Promise<ApiResponse<void>> {
    const response = await api.post<ApiResponse<void>>(`/teams/${teamId}/invite`, {
      email,
      role
    });
    return response.data;
  }
  
  async getTeamMembers(
    teamId: string, 
    page: number = 1, 
    limit: number = 20
  ): Promise<PaginatedResponse<any>> {
    const response = await api.get<PaginatedResponse<any>>(`/teams/${teamId}/members`, {
      params: { page, limit }
    });
    return response.data;
  }
}

export const teamService = new TeamService();