// src/components/shared/EmptyState.tsx
import React from 'react';
import Button from '../ui/Button';


interface EmptyStateProps {
  title: string;
  message: string;
  icon?: string | React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon = '📭',
  actionLabel,
  onAction,
  actionIcon
}) => {
  return (
    <div className="text-center py-12 px-4">
      <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-gray-100 mb-6">
        {typeof icon === 'string' ? (
          <span className="text-3xl">{icon}</span>
        ) : (
          <div className="text-3xl">{icon}</div>
        )}
      </div>
      
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {title}
      </h3>
      
      <p className="text-gray-600 max-w-md mx-auto mb-6">
        {message}
      </p>
      
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          leftIcon={actionIcon}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

// Also export a default version if needed
export default EmptyState;