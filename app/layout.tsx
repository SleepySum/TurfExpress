import type { Metadata } from 'next';
import './globals.css';
import { TurfProvider } from '@/context/TurfContext';
import { PixelThemeTransition } from '@/components/PixelThemeTransition';
import { PixelCursor } from '@/components/PixelCursor';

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
      <body className="min-h-screen bg-cream dark:bg-brunswick-950 text-brunswick dark:text-champagne antialiased selection:bg-moss selection:text-white transition-colors duration-200">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('turf_theme_v1')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
        <TurfProvider>
          {children}
          <PixelThemeTransition />
          <PixelCursor />
        </TurfProvider>
      </body>
    </html>
  );
}
