export interface User {
  id: string;
  email: string;
  name?: string;
  role: 'AppOwner' | 'AccountAdmin' | 'DepartmentAdmin' | 'User'; 
}
export interface LoginCredentials {
  email: string;
  password: string;
}
export interface AuthResponse {
  accessToken: string;
  user: User;
}