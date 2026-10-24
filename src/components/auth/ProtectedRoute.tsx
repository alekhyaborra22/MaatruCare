import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireApproval?: boolean;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requireApproval = true,
}: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Verifying security credentials..." />
      </div>
    );
  }

  // 1. Unauthenticated check
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Staff approval enforcement
  // Staff accounts (ASHA, Hospital Coordinator) require is_approved: true
  if (
    requireApproval &&
    profile &&
    (profile.role === 'asha_worker' || profile.role === 'hospital_coordinator') &&
    !profile.is_approved
  ) {
    // If not already on /pending-approval, redirect
    if (location.pathname !== '/pending-approval') {
      return <Navigate to="/pending-approval" replace />;
    }
  }

  // 3. Allowed roles check
  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    // Redirect to the user's appropriate home dashboard
    if (profile.role === 'pregnant_woman') {
      return <Navigate to="/patient/dashboard" replace />;
    } else if (profile.role === 'asha_worker') {
      return <Navigate to="/asha/dashboard" replace />;
    } else if (profile.role === 'hospital_coordinator') {
      return <Navigate to="/hospital/dashboard" replace />;
    }
  }

  return <>{children}</>;
}
