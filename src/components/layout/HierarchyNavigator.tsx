// src/components/layout/HierarchyNavigator.tsx
import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { ChevronRight, Building, Folder, Users, User } from 'lucide-react';

export const HierarchyNavigator: React.FC = () => {
  const { getCurrentHierarchy, isAppOwner } = useAuth();
  const hierarchy = getCurrentHierarchy();

  if (!hierarchy.account && !isAppOwner()) {
    return null;
  }

  const items = [
    { 
      id: 'app', 
      name: 'Lucidis', 
      icon: Building,
      show: isAppOwner() 
    },
    { 
      id: 'account', 
      name: hierarchy.account?.name, 
      icon: Building,
      show: !!hierarchy.account 
    },
    { 
      id: 'workspace', 
      name: hierarchy.workspace?.name, 
      icon: Folder,
      show: !!hierarchy.workspace 
    },
    { 
      id: 'department', 
      name: hierarchy.department?.name, 
      icon: Users,
      show: !!hierarchy.department 
    },
    { 
      id: 'team', 
      name: hierarchy.team?.name, 
      icon: User,
      show: !!hierarchy.team 
    },
  ].filter(item => item.show && item.name);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center text-sm text-gray-600">
      {items.map((item, index) => {
        const Icon = item.icon;
        
        return (
          <React.Fragment key={item.id}>
            <div className="flex items-center">
              <Icon className="w-4 h-4 mr-1" />
              <span className="font-medium">{item.name}</span>
            </div>
            {index < items.length - 1 && (
              <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};