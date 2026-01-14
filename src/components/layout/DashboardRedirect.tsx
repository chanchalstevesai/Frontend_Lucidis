// src/components/layout/DashboardRedirect.tsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LoadingSpinner } from '../shared/LoadingSpinner';

export const DashboardRedirect: React.FC = () => {
  const { getDashboardPath, loading } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!loading) {
      const path = getDashboardPath();
      navigate(path, { replace: true });
    }
  }, [navigate, getDashboardPath, loading]);
  
  return <LoadingSpinner />;
};

export default DashboardRedirect;