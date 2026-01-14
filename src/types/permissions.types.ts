// src/types/permissions.types.ts
export const PERMISSIONS = {
  CREATE_USER: 'CREATE_USER',
  EDIT_USER: 'EDIT_USER',
  DELETE_USER: 'DELETE_USER',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];
