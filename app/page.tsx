'use client';

import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { EditorialSection } from '@/components/EditorialSection';
import { PlayerView } from '@/components/PlayerView';
import { PreBookingModal } from '@/components/PreBookingModal';
import { DigitalPassModal } from '@/components/DigitalPassModal';
import { HowItWorksModal } from '@/components/HowItWorksModal';
import { MyBookingsDrawer } from '@/components/MyBookingsDrawer';
import { PlatformFooter } from '@/components/PlatformFooter';

export default function Home() {
  const scrollToTurfs = () => {
    const el = document.getElementById('booking-engine');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="min-h-screen flex flex-col justify-between">
      {/* Public Player Navigation Bar (No Owner Controls) */}
      <Navbar onScrollToTurfs={scrollToTurfs} />

      <div className="flex-1">
        {/* Visual Hero Section with Inset Rounded-3xl Card & Embedded Cinematic 4K Intro Video */}
        <Hero onExploreClick={scrollToTurfs} />

        {/* Editorial Asymmetric Two-Column Section (Horizon Reference Style) */}
        <EditorialSection onScrollToEngine={scrollToTurfs} />

        {/* Interactive Player Booking Engine & Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <PlayerView />
        </div>
      </div>

      {/* Global Interactive Modals & Drawers */}
      <PreBookingModal />
      <DigitalPassModal />
      <HowItWorksModal />
      <MyBookingsDrawer />

      {/* Unified Platform Utility Footer */}
      <PlatformFooter />
    </main>
  );
}
