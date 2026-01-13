import { useAuth } from '@/context/AuthContext';
import type { JSX } from 'react';
import { Navigate } from 'react-router-dom';
// import { useAuth } from '@/contexts/AuthContext';

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user } = useAuth();

  if (!user) { 
    // Agar login nahi hai toh login page pe bhej do
    return <Navigate to="/login" replace />;
  }

  return children;
}