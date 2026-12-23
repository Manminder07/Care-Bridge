// Developer B
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import { buildQuery, unwrapList } from '../../utils/query.js';
import RecordUploadForm from '../../components/records/RecordUploadForm.jsx';
import RecordCard from '../../components/records/RecordCard.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { RECORD_TYPES } from '../../utils/constants.js';

export default function MedicalRecords() {
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const { loading, data, error, reload } = useAsync(
    () => api.get(`${endpoints.records.my}${buildQuery({ type, q, page, limit: 10 })}`),
    [type, q, page],
  );

  const { items, pagination } = unwrapList(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Medical records</h1>
        <p className="mt-1 text-sm text-slate-500">Store reports and share them only with the doctor you choose.</p>
      </div>

      <RecordUploadForm onUploaded={reload} />

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-700">Search by title</span>
          <input
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
              setPage(1);
            }}
            placeholder="e.g. blood report"
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-700">Type</span>
          <select
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">All types</option>
            {RECORD_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <LoadingSpinner label="Loading records..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && !items.length && (
        <EmptyState title="No records found" description="Upload a report or adjust your filters." />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((record) => (
          <RecordCard key={record._id} record={record} onDeleted={reload} />
        ))}
      </div>

      <Pagination pagination={pagination} onChange={setPage} />
    </div>
  );
}
