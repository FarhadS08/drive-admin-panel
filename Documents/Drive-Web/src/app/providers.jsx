'use client';

import { AuthProvider } from '@/lib/AuthContext';
import ChatSupport from '@/components/ChatSupport';

export function Providers({ children }) {
  return (
    <AuthProvider>
      {children}
      <ChatSupport />
    </AuthProvider>
  );
}
