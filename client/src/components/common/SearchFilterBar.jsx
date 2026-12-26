export default function SearchFilterBar({
  value,
  onChange,
  placeholder = 'Search...',
  onSubmit,
  children,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-3"
    >
      <div className="relative flex items-center">
        <span className="material-symbols-outlined text-slate-400 absolute left-3.5 text-[20px] pointer-events-none">
          search
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-slate-50 dark:bg-[#090d16] border border-slate-200 dark:border-slate-700 rounded-lg pl-11 pr-20 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
        />
        {onSubmit && (
          <button
            type="submit"
            className="absolute right-2 px-3 py-1 rounded-md bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-semibold transition-colors"
          >
            Search
          </button>
        )}
      </div>
      {children}
    </form>
  );
}
