// Developer B - read-only admin appointment list.
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import { buildQuery, unwrapList } from '../../utils/query.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';

const STATUS_OPTIONS = ['', 'Booked', 'Confirmed', 'Completed', 'Cancelled', 'NoShow'];

export default function AdminAppointments() {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);

  const { loading, data, error, reload } = useAsync(
    () => api.get(`${endpoints.admin.appointments}${buildQuery({ status, date, page, limit: 10 })}`),
    [status, date, page],
  );
  const { items, pagination } = unwrapList(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">All appointments</h1>
        <p className="mt-1 text-sm text-slate-500">Read-only view across the platform.</p>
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
        <EmptyState title="No appointments found" description="Try adjusting the filters." />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Date / Time</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((appointment) => (
                <tr key={appointment._id} className="border-t border-slate-100">
                  <td className="px-4 py-3 text-slate-600">
                    {appointment.date} · {appointment.startTime}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{appointment.patient?.name || '-'}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {appointment.doctor?.user?.name || appointment.doctorName || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">Rs. {appointment.fee}</td>
                  <td className="px-4 py-3"><StatusBadge status={appointment.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}
