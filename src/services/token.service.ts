// src/services/token.service.ts
import { jwtDecode } from 'jwt-decode';
import type { UserRole } from '../types/user.types';
import type { JWTPayload } from '../types/auth.types';

class TokenService {
 setToken(token: string): void {
    localStorage.setItem('accessToken', token);
  }
  
  getToken(): string | null {
    return localStorage.getItem('accessToken');
  }
  
  setRefreshToken(refreshToken: string): void {
    localStorage.setItem('refreshToken', refreshToken);
  }
  
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }
  
  clearTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('appOwner');
  }
  decodeToken(token?: string): JWTPayload | null {
    const tokenToDecode = token || this.getToken();
    
    if (!tokenToDecode) return null;
    
    try {
      return jwtDecode<JWTPayload>(tokenToDecode);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }
  
  isTokenExpired(token?: string): boolean {
    const decoded = this.decodeToken(token);
    
    if (!decoded || !decoded.exp) {
      return true;
    }
    
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime + 30;

  }
  
  getTokenExpiration(token?: string): Date | null {
    const decoded = this.decodeToken(token);
    return decoded?.exp ? new Date(decoded.exp * 1000) : null;
  }
  
  getUserHierarchy(): JWTPayload['hierarchy'] | null {
    const decoded = this.decodeToken();
    return decoded?.hierarchy || null;
  }
  
  getUserRoles(): string[] {
    const decoded = this.decodeToken();
    return decoded?.roles || [];
  }
  
 hasRole(role: UserRole): boolean {
  return this.getUserRoles().includes(role);
}
  
  hasAnyRole(requiredRoles: UserRole[]): boolean {
    const userRoles = this.getUserRoles();
    return requiredRoles.some(role => userRoles.includes(role));
  }
  
  hasAllRoles(requiredRoles: UserRole[]): boolean {
    const userRoles = this.getUserRoles();
    return requiredRoles.every(role => userRoles.includes(role));
  }
  
  getTimeUntilExpiry(): number {
    const decoded = this.decodeToken();
    
    if (!decoded || !decoded.exp) {
      return 0;
    }
    
    const currentTime = Date.now() / 1000;
    return decoded.exp - currentTime;
  }
}

export const tokenService = new TokenService();