"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

export default function ProtectedRoute({ children, requiredRole = null }) {
  const { user, userData, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Not logged in - redirect to login
        const role = requiredRole || 'teacher';
        router.push(`/login?role=${role}`);
      } else if (requiredRole && userData?.type !== requiredRole) {
        // Logged in but wrong role - redirect to appropriate home
        if (userData?.type === 'student') {
          router.push('/student/home');
        } else if (userData?.type === 'teacher') {
          router.push('/teacher/home');
        } else {
          router.push('/');
        }
      } else if (userData?.type === 'teacher' && userData?.approvalStatus !== 'approved') {
        // Teacher not yet approved - redirect to pending page
        router.push('/teacher/pending');
      }
    }
  }, [user, userData, loading, router, requiredRole]);

  // Show loading state while checking auth
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px'
      }}>
        იტვირთება...
      </div>
    );
  }

  // Don't render children if not authenticated or wrong role
  if (!user || (requiredRole && userData?.type !== requiredRole)) {
    return null;
  }

  // Don't render children if teacher is not approved
  if (userData?.type === 'teacher' && userData?.approvalStatus !== 'approved') {
    return null;
  }

  return <>{children}</>;
}
