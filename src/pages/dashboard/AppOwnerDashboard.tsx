// src/pages/dashboard/AppOwnerDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Table } from '../../components/ui/Table';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { ErrorToast } from '../../components/shared/ErrorToast';
import { CreateAccountModal } from '../../components/modals/CreateAccountModal';
import { EditAccountModal } from '../../components/modals/EditAccountModal';
import { InviteUserModal } from '../../components/modals/InviteUserModal';
import { accountsService, type Account } from '../../services/accounts.service';
import {
  Building,
  Users,
  Mail,
  Plus,
  Activity,
  AlertCircle,
  CheckCircle,
  XCircle,
  TrendingUp,
  DollarSign,
  Settings,
  Eye,
  Shield,
  Clock,
  Edit,
  Trash2,
  UserPlus
} from 'lucide-react';

export interface SystemMetric {
  name: string;
  value: number;
  change: number;
  icon: React.ReactNode;
  color: string;
}


const SYSTEM_METRICS: SystemMetric[] = [
  {
    name: 'Total Tenants',
    value: 12,
    change: 15,
    icon: <Building className="w-5 h-5" />,
    color: 'text-blue-600 bg-blue-100'
  },
  {
    name: 'Active Users',
    value: 1234,
    change: 8,
    icon: <Users className="w-5 h-5" />,
    color: 'text-green-600 bg-green-100'
  },
  {
    name: 'Total Emails',
    value: 8452,
    change: 12,
    icon: <Mail className="w-5 h-5" />,
    color: 'text-purple-600 bg-purple-100'
  },
  {
    name: 'Monthly Revenue',
    value: 28999,
    change: 18,
    icon: <DollarSign className="w-5 h-5" />,
    color: 'text-yellow-600 bg-yellow-100'
  }
];

export const AppOwnerDashboard: React.FC = () => {
  const navigate = useNavigate();
  
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  
  const systemMetrics = SYSTEM_METRICS;
  
  useEffect(() => {
    fetchAccounts();
  }, []);
  
  useEffect(() => {
    filterAccounts();
  }, [searchQuery, accounts]);
  
  const fetchAccounts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await accountsService.getAllAccounts();
      setAccounts(data);
      setFilteredAccounts(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };
  
  const filterAccounts = () => {
    let filtered = [...accounts];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(account => 
        account.name.toLowerCase().includes(query) ||
        account.slug.toLowerCase().includes(query)
      );
    }
    
    setFilteredAccounts(filtered);
  };
  
  const handleCreateAccount = async (data: { name: string; slug: string }) => {
    await accountsService.createAccount(data);
    await fetchAccounts(); // Refresh list
  };
  
  const handleUpdateAccount = async (accountId: string, data: { name?: string; slug?: string }) => {
    await accountsService.updateAccount(accountId, data);
    await fetchAccounts(); // Refresh list
  };
  
  const handleDeleteAccount = async (accountId: string) => {
    if (!window.confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
      return;
    }
    
    try {
      await accountsService.deleteAccount(accountId);
      await fetchAccounts(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete account');
    }
  };
  
  const handleInviteUser = async (accountId: string, email: string, role: 'ADMIN' | 'MEMBER') => {
    await accountsService.inviteUser(accountId, { email, role });
  };
  
  const handleViewAccount = (accountId: string) => {
    navigate(`/dashboard/account/${accountId}`);
  };
  
  const handleEditAccount = (account: Account) => {
    setSelectedAccount(account);
    setIsEditModalOpen(true);
  };
  
  const handleInviteClick = (account: Account) => {
    setSelectedAccount(account);
    setIsInviteModalOpen(true);
  };
  
  const handleViewSystemAnalytics = () => {
    navigate('/dashboard/app-owner/analytics');
  };
  
  const handleViewSystemSettings = () => {
    navigate('/dashboard/app-owner/settings');
  };
  
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };
  
  if (loading) {
    return <LoadingSpinner fullScreen />;
  }
  
  const columns = [
    {
      key: 'name',
      header: 'Account',
      render: (account: Account) => (
        <div className="flex items-center">
          <Building className="w-5 h-5 mr-3 text-gray-500" />
          <div>
            <div className="font-medium text-gray-900">{account.name}</div>
            <div className="text-sm text-gray-500">/{account.slug}</div>
          </div>
        </div>
      )
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (account: Account) => (
        <div className="text-sm text-gray-600">
          {formatDate(account.createdAt)}
        </div>
      )
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      render: (account: Account) => (
        <div className="text-sm text-gray-600">
          {formatDate(account.updatedAt)}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (account: Account) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewAccount(account.id)}
            title="View Account"
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleEditAccount(account)}
            title="Edit Account"
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleInviteClick(account)}
            title="Invite User"
          >
            <UserPlus className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDeleteAccount(account.id)}
            title="Delete Account"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </Button>
        </div>
      )
    }
  ];
  
  const systemHealth = {
    overall: 'operational',
    services: [
      { name: 'Authentication', status: 'up', latency: '45ms' },
      { name: 'Database', status: 'up', latency: '120ms' },
      { name: 'Email Service', status: 'degraded', latency: '320ms' },
      { name: 'File Storage', status: 'up', latency: '85ms' }
    ]
  };
  
  const recentActivities = [
    { id: 1, action: 'Account "Acme Corp" created', user: 'System', time: '10:30 AM' },
    { id: 2, action: '5 new users added to TechSolutions', user: 'Auto-sync', time: '09:45 AM' },
    { id: 3, action: 'GlobalCorp upgraded to Enterprise plan', user: 'Admin', time: 'Yesterday' },
    { id: 4, action: '24 new users onboarded', user: 'Auto-sync', time: 'Dec 28' }
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            App Owner Dashboard
          </h1>
          <p className="text-gray-600">
            System-wide administration and monitoring
          </p>
        </div>
        
        <div className="flex space-x-3">
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Account
          </Button>
          <Button
            variant="outline"
            onClick={handleViewSystemSettings}
            leftIcon={<Settings className="w-4 h-4" />}
          >
            System Settings
          </Button>
        </div>
      </div>
      
      {/* System Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {systemMetrics.map((metric, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{metric.name}</p>
                <div className="flex items-baseline mt-1">
                  <p className="text-2xl font-bold">
                    {metric.name === 'Monthly Revenue' ? `$${metric.value}` : metric.value.toLocaleString()}
                  </p>
                  <span className="ml-2 text-sm text-green-600 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {metric.change}%
                  </span>
                </div>
              </div>
              <div className={`p-3 rounded-full ${metric.color}`}>
                {metric.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tenant Accounts */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
            <h2 className="text-xl font-semibold text-gray-900">
              Tenant Accounts
            </h2>
            
            <div className="flex items-center space-x-4">
              <Input
                placeholder="Search accounts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full md:w-64"
              />
            </div>
          </div>
          
          {filteredAccounts.length > 0 ? (
            <Table
              data={filteredAccounts}
              columns={columns}
              emptyMessage="No accounts found"
            />
          ) : (
            <div className="text-center py-10">
              <Building className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                No accounts found
              </h3>
              <p className="text-gray-500 mb-4">
                {searchQuery ? 'Try a different search term' : 'Create your first account'}
              </p>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                Create Account
              </Button>
            </div>
          )}
          
          <div className="mt-6 flex items-center justify-between text-sm text-gray-500">
            <span>Showing {filteredAccounts.length} of {accounts.length} accounts</span>
            <Button variant="ghost" size="sm" onClick={handleViewSystemAnalytics}>
              View All Analytics
            </Button>
          </div>
        </Card>
        
        {/* System Health */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              System Health
            </h2>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm text-green-600 font-medium">
                {systemHealth.overall.toUpperCase()}
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            {systemHealth.services.map((service, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{service.name}</p>
                  <p className="text-sm text-gray-500">Latency: {service.latency}</p>
                </div>
                <div className="flex items-center">
                  {service.status === 'up' ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : service.status === 'degraded' ? (
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  <span className={`ml-2 text-sm font-medium ${
                    service.status === 'up' ? 'text-green-600' :
                    service.status === 'degraded' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {service.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="font-medium text-gray-900 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleViewSystemSettings}
              >
                <Settings className="w-4 h-4 mr-2" />
                System Settings
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate('/dashboard/app-owner/billing')}
              >
                <DollarSign className="w-4 h-4 mr-2" />
                Billing Overview
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate('/dashboard/app-owner/logs')}
              >
                <Activity className="w-4 h-4 mr-2" />
                Audit Logs
              </Button>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Two Column Layout - Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Activity
            </h2>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            {recentActivities.map(activity => (
              <div key={activity.id} className="flex items-start">
                <div className="bg-blue-100 p-2 rounded-full mr-3">
                  <Activity className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    {activity.action}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">{activity.user}</span>
                    <span className="text-xs text-gray-500">{activity.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-4"
            onClick={() => navigate('/dashboard/app-owner/activity')}
          >
            View All Activity
          </Button>
        </Card>
        
        {/* Security Overview */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Security Overview
            </h2>
            <Shield className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Failed Login Attempts</p>
                <p className="text-sm text-gray-500">Last 24 hours</p>
              </div>
              <span className="text-lg font-bold text-green-600">3</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">API Rate Limit Usage</p>
                <p className="text-sm text-gray-500">Across all tenants</p>
              </div>
              <div>
                <div className="h-2 w-24 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-3/4"></div>
                </div>
                <span className="text-xs text-gray-500">75% used</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Data Backup</p>
                <p className="text-sm text-gray-500">Last successful</p>
              </div>
              <span className="text-sm text-green-600">Today, 02:00 AM</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">SSL/TLS Status</p>
                <p className="text-sm text-gray-500">Certificate expiry</p>
              </div>
              <span className="text-sm text-yellow-600">45 days</span>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Last security scan</span>
              <span className="text-sm font-medium text-green-600">Passed</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-3"
              onClick={() => navigate('/dashboard/app-owner/security')}
            >
              Run Security Scan
            </Button>
          </div>
        </Card>
      </div>
      
      {/* Modals */}
      <CreateAccountModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateAccount}
      />
      
      <EditAccountModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedAccount(null);
        }}
        account={selectedAccount}
        onSubmit={handleUpdateAccount}
      />
      
      <InviteUserModal
        isOpen={isInviteModalOpen}
        onClose={() => {
          setIsInviteModalOpen(false);
          setSelectedAccount(null);
        }}
        accountId={selectedAccount?.id || ''}
        accountName={selectedAccount?.name || ''}
        onSubmit={handleInviteUser}
      />
      
      {error && (
        <ErrorToast 
          message={error}
          onClose={() => setError(null)}
        />
      )}
    </div>
  );
};