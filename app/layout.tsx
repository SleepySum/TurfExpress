import type { Metadata } from 'next';
import './globals.css';
import { TurfProvider } from '@/context/TurfContext';

export const metadata: Metadata = {
  title: 'Horizon Turfs — City Sports Turf Booking & Owner Portal',
  description:
    'Discover remaining evening slots across premier football, box cricket, and padel turfs. Lock your court with an instant ₹150 pre-booking token and pay balance at kickoff.',
  keywords: [
    'turf booking',
    'box cricket',
    'football turf',
    'padel tennis',
    'pickleball',
    'pre-booking token deposit',
    'sports court rental',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 dark:bg-[#121417] text-slate-900 dark:text-slate-100 antialiased selection:bg-turf selection:text-white transition-colors duration-200">
        <TurfProvider>{children}</TurfProvider>
      </body>
    </html>
  );
}
