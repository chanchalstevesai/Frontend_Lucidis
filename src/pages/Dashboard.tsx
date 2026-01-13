// src/pages/Dashboard.tsx

import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 to-slate-950">
      

      {/* Main Content */}
      <div className="ml-64 flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6">
            Welcome, {user?.email?.split('@')[0] || 'User'}
          </h1>
          
          <p className="text-slate-400 mb-8">
            Role: <span className="text-blue-400 font-medium">{user?.role}</span>
          </p>

          {/* Placeholder Cards - repo ke vibe ke hisaab se */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
              <h3 className="text-lg font-medium text-white mb-2">Recent Conversations</h3>
              <p className="text-slate-400">No recent activity yet.</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
              <h3 className="text-lg font-medium text-white mb-2">Pending Tasks</h3>
              <p className="text-slate-400">0 tasks pending</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
              <h3 className="text-lg font-medium text-white mb-2">Quick Actions</h3>
              <p className="text-slate-400">Create new task or message</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}