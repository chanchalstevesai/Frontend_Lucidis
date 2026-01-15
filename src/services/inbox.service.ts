// src/services/inbox.service.ts
import type { ApiResponse } from './accounts.service';
import api from './api';
import type { PaginatedResponse } from '../types/pagination.types';
import type { Conversation, Message } from '../types/inbox.types';

class InboxService {
  async getConversations(
    workspaceId: string,
    page: number = 1,
    limit: number = 20,
    status?: string,
    search?: string
  ): Promise<PaginatedResponse<Conversation>> {
    const response = await api.get<PaginatedResponse<Conversation>>('/inbox/conversations', {
      params: { 
        workspaceId, 
        page, 
        limit, 
        status, 
        search 
      },
      headers: { 'x-workspace-id': workspaceId }
    });
    return response.data;
  }
  
  async getConversationById(
    conversationId: string,
    workspaceId: string
  ): Promise<ApiResponse<Conversation>> {
    const response = await api.get<ApiResponse<Conversation>>(`/inbox/conversations/${conversationId}`, {
      params: { workspaceId },
      headers: { 'x-workspace-id': workspaceId }
    });
    return response.data;
  }
  
  async getMessages(
    conversationId: string,
    workspaceId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<PaginatedResponse<Message>> {
    const response = await api.get<PaginatedResponse<Message>>(
      `/inbox/conversations/${conversationId}/messages`,
      {
        params: { workspaceId, page, limit },
        headers: { 'x-workspace-id': workspaceId }
      }
    );
    return response.data;
  }
  
  async createMockMessage(data: {
    workspaceId: string;
    fromEmail: string;
    fromName: string;
    toEmail: string;
    toName: string;
    subject: string;
    body: string;
    bodyHtml?: string;
  }): Promise<ApiResponse<Conversation>> {
    const response = await api.post<ApiResponse<Conversation>>('/inbox/mock-message', data);
    return response.data;
  }
  
  async sendReply(
    conversationId: string,
    workspaceId: string,
    body: string,
    bodyHtml?: string
  ): Promise<ApiResponse<Message>> {
    const response = await api.post<ApiResponse<Message>>(
      `/inbox/conversations/${conversationId}/reply`,
      { body, bodyHtml },
      {
        params: { workspaceId },
        headers: { 'x-workspace-id': workspaceId }
      }
    );
    return response.data;
  }
  
  async updateConversationStatus(
    conversationId: string,
    workspaceId: string,
    status: string
  ): Promise<ApiResponse<Conversation>> {
    const response = await api.put<ApiResponse<Conversation>>(
      `/inbox/conversations/${conversationId}/status`,
      { status },
      {
        params: { workspaceId },
        headers: { 'x-workspace-id': workspaceId }
      }
    );
    return response.data;
  }
  
  async assignConversation(
    conversationId: string,
    workspaceId: string,
    assignTo: string
  ): Promise<ApiResponse<Conversation>> {
    const response = await api.put<ApiResponse<Conversation>>(
      `/inbox/conversations/${conversationId}/assign`,
      { assignTo },
      {
        params: { workspaceId },
        headers: { 'x-workspace-id': workspaceId }
      }
    );
    return response.data;
  }
  
  async markAsRead(
    conversationId: string,
    workspaceId: string
  ): Promise<ApiResponse<void>> {
    const response = await api.put<ApiResponse<void>>(
      `/inbox/conversations/${conversationId}/read`,
      {},
      {
        params: { workspaceId },
        headers: { 'x-workspace-id': workspaceId }
      }
    );
    return response.data;
  }
  
  async starConversation(
    conversationId: string,
    workspaceId: string,
    starred: boolean
  ): Promise<ApiResponse<void>> {
    const response = await api.put<ApiResponse<void>>(
      `/inbox/conversations/${conversationId}/star`,
      { starred },
      {
        params: { workspaceId },
        headers: { 'x-workspace-id': workspaceId }
      }
    );
    return response.data;
  }
}

export const inboxService = new InboxService();