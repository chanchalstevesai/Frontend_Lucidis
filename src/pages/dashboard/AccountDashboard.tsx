// src/pages/dashboard/AccountDashboard.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { PermissionGuard } from '../../components/shared/PermissionGuard';
import { ErrorToast } from '../../components/shared/ErrorToast';
import { Building, Users, Mail, Plus, ChevronRight, Settings } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import type { Workspace } from '../../types/user.types';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { workspaceService } from '../../services/workspaces.service';

// Mock data - Replace with API call
const MOCK_WORKSPACES: Workspace[] = [
  {
    id: 'ws_1',
    name: 'Marketing',
    description: 'Marketing and communications workspace',
    userCount: 18,
    emailCount: 124,
    createdAt: '2024-01-10',
    status: 'active'
  },
  {
    id: 'ws_2',
    name: 'Sales',
    description: 'Sales team workspace',
    userCount: 22,
    emailCount: 89,
    createdAt: '2024-01-12',
    status: 'active'
  },
  {
    id: 'ws_3',
    name: 'Support',
    description: 'Customer support workspace',
    userCount: 5,
    emailCount: 42,
    createdAt: '2024-01-15',
    status: 'active'
  }
];

export const AccountDashboard: React.FC = () => {
  const { accountId } = useParams<{ accountId: string }>();
  const navigate = useNavigate();
  const { 
    getCurrentHierarchy,
  } = useAuth();
  
  const [workspaces, setWorkspaces] = useState<Workspace[]>(MOCK_WORKSPACES);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const hierarchy = getCurrentHierarchy();
  const accountName = hierarchy.account?.name || 'Account';
  
  useEffect(() => {
    // TODO: Fetch workspaces from API
    fetchWorkspaces();
  }, [accountId]);
  
const fetchWorkspaces = async () => {
  setLoading(true);
  try {
    if (accountId) {
      const response = await workspaceService.getAllWorkspaces(accountId, 1, 10);
      if (response.success) {
        setWorkspaces(response.data);
      }
    }
  } catch (err) {
    setError('Failed to load workspaces');
  } finally {
    setLoading(false);
  }
};
  
  const handleCreateWorkspace = () => {
    navigate(`/dashboard/account/${accountId}/workspace/new`);
  };
  
  const handleViewWorkspace = (workspaceId: string) => {
    navigate(`/dashboard/workspace/${workspaceId}`);
  };
  
  const handleInviteUsers = () => {
    navigate(`/dashboard/account/${accountId}/invite`);
  };
  
  const handleViewAnalytics = () => {
    navigate(`/dashboard/account/${accountId}/analytics`);
  };
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  const columns = [
    {
      key: 'name',
      header: 'Workspace Name',
      render: (workspace: Workspace) => (
        <div className="flex items-center">
          <Building className="w-5 h-5 mr-3 text-blue-500" />
          <div>
            <div className="font-medium text-gray-900">{workspace.name}</div>
            <div className="text-sm text-gray-500">{workspace.description}</div>
          </div>
        </div>
      )
    },
    {
      key: 'stats',
      header: 'Statistics',
      render: (workspace: Workspace) => (
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-1 text-gray-400" />
            <span className="text-sm">{workspace.userCount} users</span>
          </div>
          <div className="flex items-center">
            <Mail className="w-4 h-4 mr-1 text-gray-400" />
            <span className="text-sm">{workspace.emailCount} emails</span>
          </div>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (workspace: Workspace) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewWorkspace(workspace.id)}
          >
            View
          </Button>
          <Button
            size="sm"
            variant="ghost"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];
  
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {accountName} Dashboard
          </h1>
          <p className="text-gray-600">
            Account ID: {accountId} • Plan: Enterprise • Users: 45/100
          </p>
        </div>
        
        <div className="flex space-x-3">
          <PermissionGuard requiredPermission="create_workspace">
            <Button
              onClick={handleCreateWorkspace}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Create Workspace
            </Button>
          </PermissionGuard>
          
          <PermissionGuard requiredPermission="invite_users">
            <Button
              variant="outline"
              onClick={handleInviteUsers}
              leftIcon={<Users className="w-4 h-4" />}
            >
              Invite Users
            </Button>
          </PermissionGuard>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Workspaces</p>
              <p className="text-2xl font-bold">3</p>
            </div>
            <Building className="w-10 h-10 text-blue-100 bg-blue-500 p-2 rounded-lg" />
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Users</p>
              <p className="text-2xl font-bold">45</p>
              <p className="text-xs text-green-600">+5 this month</p>
            </div>
            <Users className="w-10 h-10 text-green-100 bg-green-500 p-2 rounded-lg" />
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Emails</p>
              <p className="text-2xl font-bold">255</p>
              <p className="text-xs text-blue-600">42 today</p>
            </div>
            <Mail className="w-10 h-10 text-purple-100 bg-purple-500 p-2 rounded-lg" />
          </div>
        </Card>
      </div>
      
      {/* Workspaces Section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Workspaces
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleViewAnalytics}
          >
            View Analytics
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
        
        {workspaces.length > 0 ? (
          <Table
            data={workspaces}
            columns={columns}
            emptyMessage="No workspaces found"
          />
        ) : (
          <div className="text-center py-10">
            <Building className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No workspaces yet
            </h3>
            <p className="text-gray-500 mb-4">
              Create your first workspace to get started
            </p>
            <PermissionGuard requiredPermission="create_workspace">
              <Button onClick={handleCreateWorkspace}>
                Create Workspace
              </Button>
            </PermissionGuard>
          </div>
        )}
      </Card>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <PermissionGuard requiredPermission="create_workspace">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={handleCreateWorkspace}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Workspace
              </Button>
            </PermissionGuard>
            
            <PermissionGuard requiredPermission="invite_users">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={handleInviteUsers}
              >
                <Users className="w-4 h-4 mr-2" />
                Invite Team Members
              </Button>
            </PermissionGuard>
            
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={handleViewAnalytics}
            >
              <Building className="w-4 h-4 mr-2" />
              View Account Analytics
            </Button>
          </div>
        </Card>
        
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="bg-blue-100 p-2 rounded-full mr-3">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm">
                  <span className="font-medium">Sarah Chen</span> joined the Sales workspace
                </p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="bg-green-100 p-2 rounded-full mr-3">
                <Mail className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm">
                  <span className="font-medium">15 new emails</span> received in Marketing
                </p>
                <p className="text-xs text-gray-500">4 hours ago</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="bg-purple-100 p-2 rounded-full mr-3">
                <Building className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm">
                  <span className="font-medium">Support workspace</span> was created
                </p>
                <p className="text-xs text-gray-500">Today</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
      
      {error && (
        <ErrorToast 
          message={error}
          onClose={() => setError(null)}
        />
      )}
    </div>
  );
};