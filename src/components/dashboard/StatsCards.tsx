import { useQuery } from '@tanstack/react-query';
import { Building2, Briefcase, Users, Inbox } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

export default function StatsCards() {
  const { data: convos } = useQuery({
    queryKey: ['conversations-summary'],
    queryFn: () => api.get('/api/v1/inbox/conversations?workspaceId=selected&limit=0').then(res => res.data), // adjust for summary
  });

  // Fake stats for now - replace with real API calls (e.g. GET /accounts count, etc.)
  const stats = [
    { title: 'Accounts', value: 5, icon: Building2, role: 'AppOwner' },
    { title: 'Workspaces', value: 12, icon: Briefcase, role: 'AppOwner' },
    { title: 'Departments', value: 28, icon: Users },
    { title: 'Teams', value: 45, icon: Users },
    { title: 'Users', value: 120, icon: Users },
    { title: 'Open Conversations', value: convos?.total || 0, icon: Inbox },
  ];

  const { user } = useAuth();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {stats
        .filter(stat => !stat.role || stat.role === user?.role)
        .map((stat) => (
          <Card key={stat.title} className="bg-slate-800 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}