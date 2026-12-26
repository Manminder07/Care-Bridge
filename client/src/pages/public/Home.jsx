// Developer A - Public Home / Doctor Discovery page matching Stitch Option 2
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import { buildQuery, unwrapList } from '../../utils/query.js';
import DoctorFilters from '../../components/doctors/DoctorFilters.jsx';
import DoctorCard from '../../components/doctors/DoctorCard.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const INITIAL_FILTERS = {
  q: '',
  specialization: '',
  city: '',
  maxFee: '',
  minExperience: '',
  minRating: '',
  sort: 'rating',
};

export default function Home() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  const specsRequest = useAsync(() => api.get(endpoints.specializations.list), []);
  const doctorsRequest = useAsync(
    () => api.get(`${endpoints.doctors.list}${buildQuery({ ...filters, page, limit: 8 })}`),
    [filters, page]
  );

  const specializations = specsRequest.data?.data?.data || specsRequest.data?.data || [];
  const { items: doctors, pagination } = unwrapList(doctorsRequest.data?.data || doctorsRequest.data);
  const totalDoctors = pagination?.total ?? doctors.length;

  const handleFiltersChange = (next) => {
    setFilters(next);
    setPage(1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Find a Specialist
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <strong className="text-cyan-600 dark:text-cyan-400 tabular-nums">{totalDoctors}</strong>{' '}
              Verified Specialists Available
            </span>
          </div>
        </div>
      </header>

      <DoctorFilters
        filters={filters}
        specializations={Array.isArray(specializations) ? specializations : []}
        onChange={handleFiltersChange}
        onReset={handleReset}
      />

      {doctorsRequest.loading && <LoadingSpinner label="Searching verified specialists..." />}
      {doctorsRequest.error && (
        <ErrorMessage message={doctorsRequest.error} onRetry={doctorsRequest.reload} />
      )}

      {!doctorsRequest.loading && !doctorsRequest.error && !doctors.length && (
        <EmptyState
          title="No matching doctors found"
          description="Try broadening your search keywords, clearing city/fee filters, or switching specializations."
          action={
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-semibold"
            >
              Clear All Filters
            </button>
          }
        />
      )}

      {!doctorsRequest.loading && !doctorsRequest.error && doctors.length > 0 && (
        <section aria-label="Specialist Directory" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </section>
      )}

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}
