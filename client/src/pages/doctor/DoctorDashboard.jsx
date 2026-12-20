// Developer B
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-2xl font-semibold text-slate-800">{value ?? 0}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

export default function DoctorDashboard() {
  const { loading, data, error, reload } = useAsync(() => api.get(endpoints.dashboard.doctor), []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  // useAsync stores the full Axios response under `data`.
  const stats = data?.data || data || {};
  const today = stats.todayAppointments || stats.today || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Doctor dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Your day and your month in numbers.</p>
        </div>
        <Link
          to="/doctor/appointments"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Manage appointments
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Today's appointments" value={stats.todayCount ?? today.length} />
        <Stat label="Upcoming appointments" value={stats.upcomingCount} />
        <Stat label="Completed this month" value={stats.completedThisMonth} />
        <Stat label="Unique patients seen" value={stats.uniquePatients} />
        <Stat label="Average rating" value={stats.averageRating ?? stats.ratingAverage} />
        <Stat label="Estimated earnings this month" value={`Rs. ${stats.estimatedEarnings ?? stats.monthlyEarnings ?? 0}`} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">Today's schedule</h2>
        {today.length ? (
          <div className="mt-4 space-y-3">
            {today.map((appointment) => (
              <Link
                key={appointment._id}
                to={`/doctor/appointments/${appointment._id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-700">{appointment.patient?.name || 'Patient'}</p>
                  <p className="text-sm text-slate-500">{appointment.startTime} - {appointment.endTime}</p>
                </div>
                <StatusBadge status={appointment.status} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState title="No appointments today" description="Enjoy the quiet, or review your upcoming schedule." />
          </div>
        )}
      </section>
    </div>
  );
}
