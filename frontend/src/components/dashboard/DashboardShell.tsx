'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ProductTour from '@/components/onboarding/ProductTour';
import SyncEngineProvider from '@/components/offline/SyncEngineProvider';

export interface User {
  id: string;
  tenantId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface ExploitationInfo {
  id: string;
  name: string;
  logoUrl: string | null;
}

export interface OnboardingStatus {
  completed: boolean;
  hasDemo: boolean;
  totalSites: number;
  tourCompleted?: boolean;
}

export default function DashboardShell({
  user,
  exploitation,
  onboarding,
  children,
}: {
  user: User;
  exploitation: ExploitationInfo | null;
  onboarding: OnboardingStatus | null;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-50">
      <SyncEngineProvider />
      
      {/* Tour guide (seulement si pas encore vu) */}
      {onboarding && <ProductTour tourCompleted={onboarding.tourCompleted || false} />}

      <Sidebar
        user={user}
        exploitation={exploitation}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="lg:pl-[260px]">
        <Header user={user} onOpenMobile={() => setMobileOpen(true)} />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}