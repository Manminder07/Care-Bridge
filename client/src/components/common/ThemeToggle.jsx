import { useTheme } from '../../context/ThemeContext.jsx';

export default function ThemeToggle({ compact = false }) {
  const { isDark, toggleTheme } = useTheme();

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151924] text-slate-700 dark:text-slate-300 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-xs font-medium"
      >
        <span className="material-symbols-outlined text-[18px] text-cyan-600 dark:text-cyan-400">
          {isDark ? 'light_mode' : 'dark_mode'}
        </span>
        <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg bg-slate-100 dark:bg-[#1c212d] hover:bg-slate-200 dark:hover:bg-[#262c3a] border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 transition-all duration-200"
    >
      <span className="flex items-center gap-2.5 text-xs font-medium">
        <span className="material-symbols-outlined text-[18px] text-cyan-600 dark:text-cyan-400">
          {isDark ? 'dark_mode' : 'light_mode'}
        </span>
        <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
      </span>
      <span className="w-8 h-4 rounded-full bg-emerald-500/25 border border-emerald-500/40 relative flex items-center px-0.5">
        <span
          className={`w-3 h-3 rounded-full bg-emerald-500 transition-transform duration-200 ${
            isDark ? 'translate-x-3.5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}
