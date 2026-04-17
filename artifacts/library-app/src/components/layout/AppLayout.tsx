import React from 'react';
import { Sidebar } from './Sidebar';
import { useAuth } from '@/lib/auth';
import { Redirect, useLocation } from 'wouter';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [location] = useLocation();

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  // Basic role protection check for layout level
  if (location.startsWith('/admin') && user?.role !== 'admin') {
    return <Redirect to="/dashboard" />;
  }

  if ((location.startsWith('/dashboard') || location.startsWith('/my-books')) && user?.role !== 'student') {
    return <Redirect to="/admin" />;
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground relative z-0">
      <div className="bg-particles" />
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
