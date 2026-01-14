// src/pages/dashboard/WorkspaceDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import PermissionGuard from '../../components/shared/PermissionGuard';
import { Table } from '../../components/ui/Table';
import { ErrorToast } from '../../components/shared/ErrorToast';
import { 
  Building, 
  Users, 
  Mail, 
  Plus, 
  ChevronRight, 
  Settings,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  Folder,
  UserPlus
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

export interface Department {
  id: string;
  name: string;
  description: string;
  teamCount: number;
  userCount: number;
  emailCount: number;
  status: 'active' | 'inactive';
}

const MOCK_DEPARTMENTS: Department[] = [
  {
    id: 'dept_1',
    name: 'Content Team',
    description: 'Content creation and management',
    teamCount: 2,
    userCount: 8,
    emailCount: 32,
    status: 'active'
  },
  {
    id: 'dept_2',
    name: 'Design Team',
    description: 'UI/UX and graphic design',
    teamCount: 2,
    userCount: 10,
    emailCount: 24,
    status: 'active'
  },
  {
    id: 'dept_3',
    name: 'Strategy Team',
    description: 'Marketing strategy and planning',
    teamCount: 1,
    userCount: 5,
    emailCount: 18,
    status: 'active'
  }
];

interface RecentActivity {
  id: string;
  user: string;
  action: string;
  target: string;
  timestamp: string;
  type: 'assignment' | 'creation' | 'update' | 'completion';
}

const MOCK_ACTIVITIES: RecentActivity[] = [
  {
    id: 'act_1',
    user: 'Sarah Chen',
    action: 'assigned email',
    target: 'Client feedback #EM-247',
    timestamp: '2 hours ago',
    type: 'assignment'
  },
  {
    id: 'act_2',
    user: 'Mike Rodriguez',
    action: 'marked as resolved',
    target: '5 client emails',
    timestamp: '4 hours ago',
    type: 'completion'
  },
  {
    id: 'act_3',
    user: 'System',
    action: 'received new email from',
    target: 'client@example.com',
    timestamp: 'Just now',
    type: 'creation'
  },
  {
    id: 'act_4',
    user: 'John Doe',
    action: 'created new department',
    target: 'Strategy Team',
    timestamp: 'Today',
    type: 'creation'
  }
];

export const WorkspaceDashboard: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();
  const { 
    getCurrentHierarchy,
  } = useAuth();
  
  const [departments, setDepartments] = useState<Department[]>(MOCK_DEPARTMENTS);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(MOCK_ACTIVITIES);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const hierarchy = getCurrentHierarchy();
  const workspaceName = hierarchy.workspace?.name || 'Workspace';
  const accountName = hierarchy.account?.name;
  
  useEffect(() => {
    fetchWorkspaceData();
  }, [workspaceId]);
  
  const fetchWorkspaceData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with API calls
      setTimeout(() => {
        setDepartments(MOCK_DEPARTMENTS);
        setRecentActivities(MOCK_ACTIVITIES);
        setLoading(false);
      }, 600);
    } catch (err) {
      setError('Failed to load workspace data');
      setLoading(false);
    }
  };
  
  const handleCreateDepartment = () => {
    navigate(`/dashboard/workspace/${workspaceId}/department/new`);
  };
  
  const handleViewDepartment = (departmentId: string) => {
    navigate(`/dashboard/department/${departmentId}`);
  };
  
  const handleViewInbox = () => {
    navigate('/inbox');
  };
  
  const handleViewAnalytics = () => {
    navigate(`/dashboard/workspace/${workspaceId}/analytics`);
  };
  
  const handleManageUsers = () => {
    navigate(`/dashboard/workspace/${workspaceId}/users`);
  };
  
  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'assignment':
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'creation':
        return <Plus className="w-4 h-4 text-green-500" />;
      case 'update':
        return <Settings className="w-4 h-4 text-yellow-500" />;
      case 'completion':
        return <CheckCircle className="w-4 h-4 text-purple-500" />;
    }
  };
  
  const getActivityColor = (type: RecentActivity['type']) => {
    switch (type) {
      case 'assignment':
        return 'bg-blue-100 text-blue-800';
      case 'creation':
        return 'bg-green-100 text-green-800';
      case 'update':
        return 'bg-yellow-100 text-yellow-800';
      case 'completion':
        return 'bg-purple-100 text-purple-800';
    }
  };
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  const columns = [
    {
      key: 'name',
      header: 'Department',
      render: (department: Department) => (
        <div className="flex items-center">
          <Folder className="w-5 h-5 mr-3 text-blue-500" />
          <div>
            <div className="font-medium text-gray-900">{department.name}</div>
            <div className="text-sm text-gray-500">{department.description}</div>
          </div>
        </div>
      )
    },
    {
      key: 'stats',
      header: 'Statistics',
      render: (department: Department) => (
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-1 text-gray-400" />
            <span className="text-sm">{department.userCount} users</span>
          </div>
          <div className="flex items-center">
            <Building className="w-4 h-4 mr-1 text-gray-400" />
            <span className="text-sm">{department.teamCount} teams</span>
          </div>
          <div className="flex items-center">
            <Mail className="w-4 h-4 mr-1 text-gray-400" />
            <span className="text-sm">{department.emailCount} emails</span>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (department: Department) => (
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          department.status === 'active' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {department.status.charAt(0).toUpperCase() + department.status.slice(1)}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (department: Department) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewDepartment(department.id)}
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
  
  const filteredDepartments = searchQuery
    ? departments.filter(dept => 
        dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dept.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : departments;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {workspaceName} Workspace
          </h1>
          <div className="flex items-center text-gray-600 mt-1">
            {accountName && (
              <>
                <span>{accountName}</span>
                <ChevronRight className="w-4 h-4 mx-2" />
              </>
            )}
            <span>Workspace ID: {workspaceId}</span>
          </div>
        </div>
        
        <div className="flex space-x-3 mt-4 md:mt-0">
          <PermissionGuard requiredPermission="create_department">
            <Button
              onClick={handleCreateDepartment}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Create Department
            </Button>
          </PermissionGuard>
          
          <Button
            variant="outline"
            onClick={handleViewInbox}
            leftIcon={<Mail className="w-4 h-4" />}
          >
            View Inbox
          </Button>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Departments</p>
              <p className="text-2xl font-bold">{departments.length}</p>
            </div>
            <Building className="w-10 h-10 text-blue-100 bg-blue-500 p-2 rounded-lg" />
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Users</p>
              <p className="text-2xl font-bold">
                {departments.reduce((sum, dept) => sum + dept.userCount, 0)}
              </p>
              <p className="text-xs text-green-600">Online: 18</p>
            </div>
            <Users className="w-10 h-10 text-green-100 bg-green-500 p-2 rounded-lg" />
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Emails</p>
              <p className="text-2xl font-bold">
                {departments.reduce((sum, dept) => sum + dept.emailCount, 0)}
              </p>
              <p className="text-xs text-red-600">24 unread</p>
            </div>
            <Mail className="w-10 h-10 text-purple-100 bg-purple-500 p-2 rounded-lg" />
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg Response Time</p>
              <p className="text-2xl font-bold">2.4h</p>
              <p className="text-xs text-blue-600">-0.3h from last week</p>
            </div>
            <Clock className="w-10 h-10 text-yellow-100 bg-yellow-500 p-2 rounded-lg" />
          </div>
        </Card>
      </div>
      
      {/* Departments Section */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
          <h2 className="text-xl font-semibold text-gray-900">
            Departments
          </h2>
          
          <div className="flex items-center space-x-4">
            <Input
              placeholder="Search departments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-64"
            />
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleViewAnalytics}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Button>
          </div>
        </div>
        
        {filteredDepartments.length > 0 ? (
          <Table
            data={filteredDepartments}
            columns={columns}
            emptyMessage="No departments found"
          />
        ) : (
          <div className="text-center py-10">
            <Folder className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No departments found
            </h3>
            <p className="text-gray-500 mb-4">
              {searchQuery ? 'Try a different search term' : 'Create your first department to organize your teams'}
            </p>
            <PermissionGuard requiredPermission="create_department">
              <Button onClick={handleCreateDepartment}>
                Create Department
              </Button>
            </PermissionGuard>
          </div>
        )}
      </Card>
      
      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              variant="outline" 
              className="w-full justify-start h-auto py-4"
              onClick={handleViewInbox}
            >
              <div className="flex items-center">
                <Mail className="w-5 h-5 mr-3 text-blue-500" />
                <div className="text-left">
                  <div className="font-medium">View Unified Inbox</div>
                  <div className="text-sm text-gray-500">Check all workspace emails</div>
                </div>
              </div>
            </Button>
            
            <PermissionGuard requiredPermission="create_department">
              <Button 
                variant="outline" 
                className="w-full justify-start h-auto py-4"
                onClick={handleCreateDepartment}
              >
                <div className="flex items-center">
                  <Plus className="w-5 h-5 mr-3 text-green-500" />
                  <div className="text-left">
                    <div className="font-medium">Create Department</div>
                    <div className="text-sm text-gray-500">Organize teams by function</div>
                  </div>
                </div>
              </Button>
            </PermissionGuard>
            
            <PermissionGuard requiredPermission="assign_users">
              <Button 
                variant="outline" 
                className="w-full justify-start h-auto py-4"
                onClick={handleManageUsers}
              >
                <div className="flex items-center">
                  <UserPlus className="w-5 h-5 mr-3 text-purple-500" />
                  <div className="text-left">
                    <div className="font-medium">Manage Users</div>
                    <div className="text-sm text-gray-500">Add or reassign team members</div>
                  </div>
                </div>
              </Button>
            </PermissionGuard>
            
            <Button 
              variant="outline" 
              className="w-full justify-start h-auto py-4"
              onClick={handleViewAnalytics}
            >
              <div className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-3 text-yellow-500" />
                <div className="text-left">
                  <div className="font-medium">View Analytics</div>
                  <div className="text-sm text-gray-500">Performance metrics & reports</div>
                </div>
              </div>
            </Button>
          </div>
        </Card>
        
        {/* Recent Activity */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-4">
            {recentActivities.map(activity => (
              <div key={activity.id} className="flex items-start">
                <div className={`p-2 rounded-full mr-3 ${getActivityColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{activity.user}</span>{' '}
                    {activity.action}{' '}
                    <span className="font-medium">{activity.target}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {activity.timestamp}
                  </p>
                </div>
              </div>
            ))}
            
            {recentActivities.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                No recent activity
              </div>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-2"
              onClick={() => navigate(`/dashboard/workspace/${workspaceId}/activity`)}
            >
              View All Activity
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Card>
      </div>
      
      {/* Workspace Status */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Workspace Status
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <span className="font-medium">Overall Status</span>
            </div>
            <span className="text-green-600 font-medium">Operational</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Email Service</span>
                <span className="text-green-600 text-sm font-medium">Active</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-3/4"></div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">User Activity</span>
                <span className="text-blue-600 text-sm font-medium">High</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-4/5"></div>
              </div>
            </div>
          </div>
        </div>
      </Card>
      
      {error && (
        <ErrorToast 
          message={error}
          onClose={() => setError(null)}
        />
      )}
    </div>
  );
};