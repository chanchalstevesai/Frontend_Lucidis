// src/types/pagination.types.ts

export type PaginatedResponse<T> = {
  success: boolean;
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  message?: string;
};

