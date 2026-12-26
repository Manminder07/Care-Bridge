// Developer A - Compact Top Bar with mobile drawer trigger, theme toggle, and quick role links
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const ROUTE_TITLES = [
  { prefix: '/patient/dashboard', title: 'Patient Dashboard' },
  { prefix: '/patient/book', title: 'Book Appointment' },
  { prefix: '/patient/appointments', title: 'My Appointments' },
  { prefix: '/patient/records', title: 'Medical Records' },
  { prefix: '/patient/prescriptions', title: 'Prescriptions' },
  { prefix: '/patient/reviews', title: 'Write Review' },
  { prefix: '/doctor/dashboard', title: 'Doctor Dashboard' },
  { prefix: '/doctor/appointments', title: 'Doctor Appointments' },
  { prefix: '/doctor/availability', title: 'Availability & Leaves' },
  { prefix: '/doctor/profile', title: 'Doctor Profile & License' },
  { prefix: '/doctor/prescription', title: 'Write Prescription' },
  { prefix: '/admin/dashboard', title: 'Admin Dashboard' },
  { prefix: '/admin/doctors', title: 'Doctor Verification Queue' },
  { prefix: '/admin/users', title: 'User Management' },
  { prefix: '/admin/specializations', title: 'Specializations' },
  { prefix: '/admin/appointments', title: 'All Appointments' },
  { prefix: '/doctors/', title: 'Doctor Profile' },
  { prefix: '/profile', title: 'Profile & Security' },
  { prefix: '/login', title: 'Sign In' },
  { prefix: '/register', title: 'Create Account' },
];

export default function Navbar({ onOpenMenu }) {
  const { user, isAuthenticated } = useAuth();
  const { pathname } = useLocation();

  const currentMatch = ROUTE_TITLES.find((item) => pathname.startsWith(item.prefix));
  const pageTitle = pathname === '/' ? 'Find a Specialist' : currentMatch?.title || 'CareBridge';

  return (
    <header className="no-print sticky top-0 z-30 bg-white/85 dark:bg-[#0f131c]/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
          <Link to="/" className="font-semibold text-slate-800 dark:text-slate-200 hover:text-emerald-500">
            CareBridge
          </Link>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-700 dark:text-slate-100 font-medium truncate">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <ThemeToggle compact />

        {isAuthenticated ? (
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-[#151924] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
            <span className="uppercase text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              {user.role}
            </span>
          </Link>
        ) : (
          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
