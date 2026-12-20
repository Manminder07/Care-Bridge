// Developer B - reusable public review list, embedded in Dev A's DoctorProfile page.
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import Pagination from '../common/Pagination.jsx';

export default function ReviewList({ doctorId }) {
  const [page, setPage] = useState(1);

  const { loading, data, error, reload } = useAsync(
    () => api.get(`${endpoints.doctors.reviews(doctorId)}?page=${page}&limit=5`),
    [doctorId, page],
  );

  if (loading) return <LoadingSpinner label="Loading reviews..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  // useAsync stores the full Axios response under `data`.
  const payload = data?.data || data || {};
  const reviews = payload.data || [];
  if (!reviews.length) return <EmptyState title="No reviews yet" description="Be the first to review this doctor." />;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800">Patient reviews</h3>
        {typeof payload.ratingAverage === 'number' && (
          <span className="text-sm text-slate-500">
            Average {payload.ratingAverage.toFixed(1)} / 5 ({payload.ratingCount ?? reviews.length})
          </span>
        )}
      </div>

      {reviews.map((review) => (
        <article key={review._id} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-700">
              {review.patient?.name || 'Patient'}
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
              {review.rating} / 5
            </span>
          </div>
          {review.comment && <p className="mt-2 text-sm text-slate-600">{review.comment}</p>}
          {review.createdAt && (
            <p className="mt-2 text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
          )}
        </article>
      ))}

      <Pagination pagination={payload.pagination} onChange={setPage} />
    </div>
  );
}
