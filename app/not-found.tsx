import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-cream dark:bg-brunswick-950 text-brunswick dark:text-champagne text-center">
      <div className="p-8 sm:p-10 rounded-[32px] bg-champagne/30 dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 max-w-md w-full space-y-4 shadow-subtle">
        <span className="inline-block px-3 py-1 rounded-full bg-champagne text-brunswick text-xs font-bold uppercase tracking-widest">
          404 • TurfSync
        </span>
        <h2 className="text-3xl font-black tracking-tight">Page Not Found</h2>
        <p className="text-xs sm:text-sm text-paynes dark:text-champagne/70">
          The turf court or page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex px-6 py-2.5 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick font-bold text-sm transition shadow-sm"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
