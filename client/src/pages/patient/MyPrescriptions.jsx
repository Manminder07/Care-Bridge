// Developer B
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import { buildQuery, unwrapList } from '../../utils/query.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';

export default function MyPrescriptions() {
  const [page, setPage] = useState(1);
  const { loading, data, error, reload } = useAsync(
    () => api.get(`${endpoints.prescriptions.my}${buildQuery({ page, limit: 10 })}`),
    [page],
  );
  const { items, pagination } = unwrapList(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">My prescriptions</h1>
        <p className="mt-1 text-sm text-slate-500">Prescriptions from your completed appointments.</p>
      </div>

      {loading && <LoadingSpinner label="Loading prescriptions..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && !items.length && (
        <EmptyState title="No prescriptions yet" description="They appear after an appointment is completed." />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((prescription) => (
          <article key={prescription._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-800">
              {prescription.diagnosis || 'Prescription'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Doctor: {prescription.doctor?.user?.name || prescription.doctorName || '-'}
            </p>
            {prescription.followUpDate && (
              <p className="mt-1 text-sm text-slate-500">Follow-up: {prescription.followUpDate}</p>
            )}
            <Link
              to={`/patient/prescriptions/${prescription._id}`}
              className="mt-4 inline-block rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-100"
            >
              View and print
            </Link>
          </article>
        ))}
      </div>

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}
