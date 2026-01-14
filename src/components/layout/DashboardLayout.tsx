// src/components/layout/DashboardLayout.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { UserRole, Permission } from '../../types/user.types';
import LoadingSpinner from '../shared/LoadingSpinner';
import Header from './Header';
import Sidebar from './Sidebar';



interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  requiredRole?: UserRole;
  requiredPermission?: Permission;
  children?: SidebarItem[];
}

export const DashboardLayout: React.FC = () => {
  const { loading, isAuthenticated, hasRole, hasPermission } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!isAuthenticated) {
    // This should be caught by PrivateRoute, but just in case
    window.location.href = '/login';
    return null;
  }

  // Define sidebar items based on user role/permissions
  const getSidebarItems = (): SidebarItem[] => {
    const items: SidebarItem[] = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: '🏠',
        path: '/dashboard'
      },
      {
        id: 'inbox',
        label: 'Unified Inbox',
        icon: '📧',
        path: '/inbox',
        requiredPermission: Permission.VIEW_ASSIGNED_EMAILS
      }
    ];

    // App Owner specific items
    if (hasRole(UserRole.APP_OWNER)) {
      items.push({
        id: 'accounts',
        label: 'Accounts',
        icon: '🏢',
        path: '/dashboard/accounts',
        requiredPermission: Permission.VIEW_ALL_TENANTS
      });
    }

    // Account Admin specific items
    if (hasRole(UserRole.ACCOUNT_ADMIN)) {
      items.push({
        id: 'workspaces',
        label: 'Workspaces',
        icon: '📁',
        path: '/dashboard/workspaces',
        requiredPermission: Permission.CREATE_WORKSPACE
      });
      items.push({
        id: 'users',
        label: 'User Management',
        icon: '👥',
        path: '/dashboard/users',
        requiredPermission: Permission.INVITE_USERS
      });
    }

    // Workspace Manager specific items
    if (hasRole(UserRole.WORKSPACE_MANAGER)) {
      items.push({
        id: 'departments',
        label: 'Departments',
        icon: '🏢',
        path: '/dashboard/departments',
        requiredPermission: Permission.CREATE_DEPARTMENT
      });
    }

    // Settings for everyone
    items.push({
      id: 'settings',
      label: 'Settings',
      icon: '⚙️',
      path: '/settings'
    });

    return items.filter(item => {
      if (item.requiredRole && !hasRole(item.requiredRole)) return false;
      if (item.requiredPermission && !hasPermission(item.requiredPermission)) return false;
      return true;
    });
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar items={getSidebarItems()} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};