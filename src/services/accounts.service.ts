// src/services/accounts.service.ts
import api from './api';

export interface Account {
  id: string;
  name: string;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAccountRequest {
  name: string;
  slug: string;
}

export interface UpdateAccountRequest {
  name?: string;
  slug?: string;
}

export interface InviteUserRequest {
  email: string;
  role: 'ADMIN' | 'MEMBER';
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

class AccountsService {
  /**
   * Get all accounts
   */
  async getAllAccounts(): Promise<Account[]> {
    const response = await api.get<ApiResponse<Account[]>>('/accounts');
    return response.data.data;
  }

  /**
   * Get account by ID
   */
  async getAccountById(accountId: string): Promise<Account> {
    const response = await api.get<ApiResponse<Account>>(`/accounts/${accountId}`);
    return response.data.data;
  }

  /**
   * Create a new account
   */
  async createAccount(data: CreateAccountRequest): Promise<Account> {
    const response = await api.post<ApiResponse<Account>>('/accounts', data);
    return response.data.data;
  }

  /**
   * Update an account
   */
  async updateAccount(accountId: string, data: UpdateAccountRequest): Promise<Account> {
    const response = await api.put<ApiResponse<Account>>(`/accounts/${accountId}`, data);
    return response.data.data;
  }

  /**
   * Delete an account
   */
  async deleteAccount(accountId: string): Promise<void> {
    await api.delete(`/accounts/${accountId}`);
  }

  /**
   * Invite a user to an account
   */
  async inviteUser(accountId: string, data: InviteUserRequest): Promise<void> {
    await api.post(`/accounts/${accountId}/users`, data);
  }
}

export const accountsService = new AccountsService();
