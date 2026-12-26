// Developer A - 404 Not Found page
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto text-center py-16 space-y-4">
      <p className="font-display text-6xl font-bold text-emerald-500 tabular-nums">404</p>
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
        Page not found
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors"
      >
        <span className="material-symbols-outlined text-[18px]">home</span>
        Back to Directory
      </Link>
    </div>
  );
}
