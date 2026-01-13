import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Inbox, Building2, Users, Briefcase, UserCircle, 
  ChevronLeft, ChevronRight, Menu 
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Button } from '../ui/button';
// import { useAuth } from '@/context/AuthContext';

import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/inbox', label: 'Inbox', icon: Inbox },
  { path: '/accounts', label: 'Accounts', icon: Building2, roles: ['AppOwner'] },
  { path: '/workspaces', label: 'Workspaces', icon: Briefcase, roles: ['AppOwner', 'AccountAdmin'] },
  { path: '/departments', label: 'Departments', icon: Users, roles: ['AccountAdmin'] },
  { path: '/teams', label: 'Teams', icon: Users, roles: ['AccountAdmin'] },
  { path: '/users', label: 'Users', icon: UserCircle, roles: ['AccountAdmin'] },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

  const SidebarContent = ({ className, onItemClick }: { className?: string; onItemClick?: () => void }) => (
    <div className={cn('flex h-full flex-col bg-slate-900 text-slate-200', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 p-4">
        <h2 className={cn('text-xl font-bold', collapsed && 'sr-only')}>Lucidis</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400"
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {navItems
          .filter((item) => !item.roles || item.roles.includes(user?.role || ''))
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onItemClick}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 transition-colors',
                  isActive ? 'bg-slate-800 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200',
                  collapsed ? 'justify-center px-2' : 'px-3',
                  isActive && !collapsed && 'border-l-4 border-blue-500 pl-2.5'
                )
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:flex h-screen flex-col border-r border-slate-800 bg-slate-900 transition-all duration-300 sticky top-0',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden fixed top-4 left-4 z-50 text-slate-200">
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0 border-none">
          <SidebarContent onItemClick={() => { /* close drawer on click */ }} className="border-r border-slate-800" />
        </SheetContent>
      </Sheet>
    </>
  );
}