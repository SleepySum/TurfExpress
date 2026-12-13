import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-950 text-white text-center">
      <h2 className="text-3xl font-black mb-2">404 - Page Not Found</h2>
      <p className="text-sm text-slate-400 mb-6 max-w-sm">
        The turf court or page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
      >
        Return to Home
      </Link>
    </div>
  );
}
