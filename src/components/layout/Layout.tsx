import React from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { DashboardLayout } from './DashboardLayout';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();

  const isDashboardRoute =
    location.pathname.startsWith('/patient') ||
    location.pathname.startsWith('/asha') ||
    location.pathname.startsWith('/hospital');

  if (isDashboardRoute) {
    return <DashboardLayout>{children}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-lavender text-brand-text">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
