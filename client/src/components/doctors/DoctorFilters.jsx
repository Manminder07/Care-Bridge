// Developer A - Command search + 6 doctor filters matching Stitch Option 2
import { useEffect, useRef } from 'react';

export default function DoctorFilters({
  filters,
  specializations = [],
  onChange,
  onReset,
}) {
  const searchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const update = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.entries(filters).some(
    ([key, val]) => key !== 'sort' && val !== ''
  );

  const selectClass =
    'bg-slate-50 dark:bg-[#090d16] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors';

  return (
    <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-3">
      {/* Command Search Input */}
      <div className="relative flex items-center">
        <span className="material-symbols-outlined text-slate-400 absolute left-3.5 text-[20px] pointer-events-none">
          search
        </span>
        <input
          ref={searchRef}
          type="text"
          value={filters.q}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Search doctor name, specialization, clinic, or city..."
          className="w-full bg-slate-50 dark:bg-[#090d16] border border-slate-200 dark:border-slate-700 rounded-lg pl-11 pr-24 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
        />
        <div className="absolute right-3 flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Reset
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 rounded bg-slate-200/70 dark:bg-[#1c212d] border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* 6 Inline Filter Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <select
          aria-label="Specialization"
          value={filters.specialization}
          onChange={(e) => update('specialization', e.target.value)}
          className={selectClass}
        >
          <option value="">All Specializations</option>
          {specializations.map((spec) => (
            <option key={spec._id} value={spec._id}>
              {spec.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          aria-label="City"
          value={filters.city}
          onChange={(e) => update('city', e.target.value)}
          placeholder="City (e.g. Bengaluru)"
          className={selectClass}
        />

        <select
          aria-label="Max Consultation Fee"
          value={filters.maxFee}
          onChange={(e) => update('maxFee', e.target.value)}
          className={selectClass}
        >
          <option value="">Any Max Fee</option>
          <option value="500">Up to Rs. 500</option>
          <option value="800">Up to Rs. 800</option>
          <option value="1200">Up to Rs. 1,200</option>
          <option value="2000">Up to Rs. 2,000</option>
        </select>

        <select
          aria-label="Minimum Experience"
          value={filters.minExperience}
          onChange={(e) => update('minExperience', e.target.value)}
          className={selectClass}
        >
          <option value="">Any Experience</option>
          <option value="3">3+ Years</option>
          <option value="5">5+ Years</option>
          <option value="10">10+ Years</option>
          <option value="15">15+ Years</option>
        </select>

        <select
          aria-label="Minimum Rating"
          value={filters.minRating}
          onChange={(e) => update('minRating', e.target.value)}
          className={selectClass}
        >
          <option value="">Any Rating</option>
          <option value="3.5">3.5+ Stars</option>
          <option value="4">4.0+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
        </select>

        <select
          aria-label="Sort Doctors"
          value={filters.sort}
          onChange={(e) => update('sort', e.target.value)}
          className={selectClass}
        >
          <option value="rating">Sort: Highest Rated</option>
          <option value="fee_low">Sort: Fee Low to High</option>
          <option value="fee_high">Sort: Fee High to Low</option>
          <option value="experience">Sort: Most Experienced</option>
        </select>
      </div>
    </section>
  );
}
