// Developer B
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import { buildQuery, todayISO, unwrapList } from '../../utils/query.js';
import AppointmentCard from '../../components/appointments/AppointmentCard.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const STATUS_OPTIONS = ['', 'Booked', 'Confirmed', 'Completed', 'Cancelled', 'NoShow'];

export default function DoctorAppointments() {
  const [view, setView] = useState('today');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const query = view === 'today'
    ? { date: todayISO(), status, page, limit: 10 }
    : { upcoming: true, status, page, limit: 10 };

  const { loading, data, error, reload } = useAsync(
    () => api.get(`${endpoints.appointments.doctor}${buildQuery(query)}`),
    [view, status, page],
  );

  const { items, pagination } = unwrapList(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Appointments</h1>
        <p className="mt-1 text-sm text-slate-500">Confirm, complete and manage your patients.</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex gap-2">
          {['today', 'upcoming'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setView(option);
                setPage(1);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                view === option
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-700">Status</span>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option || 'All statuses'}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <LoadingSpinner label="Loading appointments..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && !items.length && (
        <EmptyState title="No appointments found" description="Try the other view or clear the status filter." />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((appointment) => (
          <AppointmentCard
            key={appointment._id}
            appointment={appointment}
            basePath="/doctor/appointments"
          />
        ))}
      </div>

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}
