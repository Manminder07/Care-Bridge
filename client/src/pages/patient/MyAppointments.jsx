// Developer B
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import { buildQuery, unwrapList } from '../../utils/query.js';
import AppointmentCard from '../../components/appointments/AppointmentCard.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const STATUS_OPTIONS = ['', 'Booked', 'Confirmed', 'Completed', 'Cancelled', 'NoShow'];

export default function MyAppointments() {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);

  const { loading, data, error, reload } = useAsync(
    () =>
      api.get(
        `${endpoints.appointments.my}${buildQuery({ status, date, page, limit: 10 })}`,
      ),
    [status, date, page],
  );

  const { items, pagination } = unwrapList(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">My appointments</h1>
        <p className="mt-1 text-sm text-slate-500">View, manage and cancel your bookings.</p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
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
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-700">Date</span>
          <input
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
      </div>

      {loading && <LoadingSpinner label="Loading appointments..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && !items.length && (
        <EmptyState title="No appointments found" description="Try changing the filters or book a new appointment." />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((appointment) => (
          <AppointmentCard key={appointment._id} appointment={appointment} />
        ))}
      </div>

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}
