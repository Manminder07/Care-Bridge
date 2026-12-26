// Developer A - Role-based sidebar rail (desktop sticky + mobile drawer) matching Stitch Option 2
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES } from '../../utils/constants.js';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_BY_ROLE = {
  public: [
    { to: '/', label: 'Find Doctors', icon: 'search', end: true },
  ],
  [ROLES.PATIENT]: [
    { to: '/', label: 'Find Doctors', icon: 'search', end: true },
    { to: '/patient/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/patient/appointments', label: 'Appointments', icon: 'calendar_month' },
    { to: '/patient/records', label: 'Health Vault', icon: 'folder_shared' },
    { to: '/patient/prescriptions', label: 'Prescriptions', icon: 'medication' },
    { to: '/profile', label: 'Profile & Security', icon: 'manage_accounts' },
  ],
  [ROLES.DOCTOR]: [
    { to: '/doctor/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/doctor/appointments', label: 'Appointments', icon: 'calendar_month' },
    { to: '/doctor/availability', label: 'Availability', icon: 'schedule' },
    { to: '/doctor/profile', label: 'Doctor Profile', icon: 'stethoscope' },
    { to: '/profile', label: 'Account', icon: 'manage_accounts' },
    { to: '/', label: 'Find Doctors', icon: 'search', end: true },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/admin/doctors', label: 'Verifications', icon: 'verified_user' },
    { to: '/admin/users', label: 'Users', icon: 'group' },
    { to: '/admin/specializations', label: 'Specializations', icon: 'stethoscope' },
    { to: '/admin/appointments', label: 'All Appointments', icon: 'calendar_month' },
    { to: '/profile', label: 'Account', icon: 'manage_accounts' },
    { to: '/', label: 'Public Directory', icon: 'search', end: true },
  ],
};

function SidebarContent({ onNavigate }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const links = isAuthenticated ? NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.public : NAV_BY_ROLE.public;

  const handleLogout = () => {
    logout();
    onNavigate?.();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold border-l-2 border-emerald-500 pl-2.5'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1c212d] hover:text-slate-900 dark:hover:text-slate-100'
    }`;

  return (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <Link to="/" onClick={onNavigate} className="flex items-center gap-3 px-2 pt-1">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
            <span
              className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-[22px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              local_hospital
            </span>
          </div>
          <div>
            <div className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight tracking-tight">
              CareBridge
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 capitalize">
              {isAuthenticated ? `${user.role} Workspace` : 'Healthcare Platform'}
            </div>
          </div>
        </Link>

        {/* Role Navigation */}
        <nav aria-label="Main Navigation" className="flex flex-col gap-1">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={navClass}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Theme Toggle & Auth Controls */}
      <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
        <ThemeToggle />

        {isAuthenticated ? (
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-[#151924] border border-slate-200 dark:border-slate-800">
              {user.avatar?.url ? (
                <img
                  src={user.avatar.url}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-emerald-500/40 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                  {user.role}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 pt-1">
            <Link
              to="/login"
              onClick={onNavigate}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1c212d] transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">login</span>
              <span>Sign In</span>
            </Link>
            <Link
              to="/register"
              onClick={onNavigate}
              className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              <span>Register</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Sidebar({ mobileOpen = false, onClose }) {
  return (
    <>
      {/* Desktop Sticky Sidebar Rail */}
      <aside className="no-print hidden md:flex flex-col w-64 shrink-0 bg-white/90 dark:bg-[#0f131c]/90 backdrop-blur-md border-r border-slate-200 dark:border-slate-800 p-4 sticky top-0 h-[calc(100vh-33px)]">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#0f131c] border-r border-slate-200 dark:border-slate-800 p-4 h-full z-10 overflow-y-auto">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
