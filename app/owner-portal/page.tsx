'use client';

import React from 'react';
import { useTurf } from '@/context/TurfContext';
import { OwnerSecurityGate } from '@/components/OwnerSecurityGate';
import { OwnerPortalNav } from '@/components/OwnerPortalNav';
import { OwnerDashboard } from '@/components/OwnerDashboard';
import { DigitalPassModal } from '@/components/DigitalPassModal';

export default function OwnerPortalPage() {
  const { isOwnerAuthenticated, isOwnerAuthChecking } = useTurf();

  // Wait for server-side session verification before deciding view
  if (isOwnerAuthChecking) {
    return (
      <div className="min-h-screen bg-cream dark:bg-brunswick-950 text-brunswick dark:text-champagne flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-xs font-semibold text-paynes dark:text-champagne/70">
          <div className="w-6 h-6 border-2 border-moss/30 border-t-moss rounded-full animate-spin" />
          <span>Verifying Partner Session...</span>
        </div>
      </div>
    );
  }

  // If not authenticated, show the restricted security gate / login
  if (!isOwnerAuthenticated) {
    return <OwnerSecurityGate />;
  }

  // Once authenticated, show the isolated Turf Owner Suite
  return (
    <div className="min-h-screen bg-cream dark:bg-brunswick-950 text-brunswick dark:text-champagne flex flex-col justify-between transition-colors">
      {/* Dedicated TurfOS Partner Navigation */}
      <OwnerPortalNav />

      {/* Main Owner Management Dashboard */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <OwnerDashboard />
      </main>

      {/* Global Modals */}
      <DigitalPassModal />

      {/* Partner Footer */}
      <footer className="border-t border-brunswick/15 dark:border-champagne/15 bg-champagne/20 dark:bg-brunswick-900/40 py-6 text-center text-xs text-paynes dark:text-champagne/70">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-semibold text-brunswick dark:text-champagne">
            <span className="text-buff font-black">T</span>
            <span className="text-paynes">urf</span>
            <span>Sync</span> <span className="text-moss">PartnerOS</span> • Multi-Venue Synchronizer
          </span>
          <span>Encrypted Session • Gate Protocol v2.4</span>
        </div>
      </footer>
    </div>
  );
}
