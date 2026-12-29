import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const fallback =
      user?.role === 'admin'
        ? '/admin/dashboard'
        : user?.role === 'faculty'
          ? '/faculty/dashboard'
          : user?.role === 'student'
            ? '/student/dashboard'
            : '/login';
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default ProtectedRoute;