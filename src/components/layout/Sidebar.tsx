// src/components/layout/Sidebar.tsx
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  children?: SidebarItem[];
}

interface SidebarProps {
  items: SidebarItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ items }) => {
  const location = useLocation();
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  
  const toggleItem = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };
  
  const isItemActive = (itemPath: string, hasChildren: boolean = false) => {
    if (hasChildren) {
      return items.some(child => 
        child.children?.some(sub => 
          location.pathname.startsWith(sub.path)
        )
      );
    }
    return location.pathname === itemPath || location.pathname.startsWith(`${itemPath}/`);
  };
  
  const handleLogout = async () => {
    await logout();
  };
  
  const renderItem = (item: SidebarItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isActive = isItemActive(item.path, hasChildren);
    const isExpanded = expandedItems.has(item.id);
    
    const baseClasses = "flex items-center px-3 py-2 text-sm rounded-lg transition-colors";
    const activeClasses = "bg-blue-50 text-blue-600 font-medium";
    const inactiveClasses = "text-gray-700 hover:bg-gray-100";
    
    const iconClasses = collapsed ? "mx-auto" : "mr-3";
    
    return (
      <div key={item.id}>
        <div 
          className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses} ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
          style={{ paddingLeft: collapsed ? '0.75rem' : `${0.75 + level * 1.5}rem` }}
        >
          {hasChildren ? (
            <button
              onClick={() => toggleItem(item.id)}
              className={`flex items-center flex-1 ${collapsed ? 'justify-center' : ''}`}
            >
              <span className={iconClasses}>{item.icon}</span>
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{item.label}</span>
                  {isExpanded ? (
                    <ChevronRight className="h-4 w-4 transform rotate-90" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </>
              )}
            </button>
          ) : (
            <NavLink
              to={item.path}
              className={`flex items-center flex-1 ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <span className={iconClasses}>{item.icon}</span>
              {!collapsed && <span className="flex-1">{item.label}</span>}
            </NavLink>
          )}
        </div>
        
        {/* Render children if expanded */}
        {hasChildren && isExpanded && !collapsed && (
          <div className="mt-1 space-y-1">
            {item.children?.map(child => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className={`flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-300 ${
      collapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Logo */}
      <div className="p-4 border-b border-gray-200">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
          {!collapsed && (
            <div className="flex items-center">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center mr-3">
                <span className="text-white font-bold text-lg">L</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">Lucidis</h1>
            </div>
          )}
          {collapsed && (
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">L</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-lg hover:bg-gray-100"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronLeft className="h-4 w-4 text-gray-500" />
            )}
          </button>
        </div>
      </div>
      
      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {items.map(item => renderItem(item))}
      </nav>
      
      {/* Logout Button */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className={`flex items-center w-full px-3 py-2 text-sm text-red-600 rounded-lg hover:bg-red-50 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? 'Sign out' : undefined}
        >
          <LogOut className={`${collapsed ? '' : 'mr-3'} h-4 w-4`} />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;