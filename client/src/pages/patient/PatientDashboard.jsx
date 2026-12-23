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

export default function PatientDashboard() {
  const { loading, data, error, reload } = useAsync(() => api.get(endpoints.dashboard.patient), []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  // useAsync stores the full Axios response under `data`.
  const stats = data?.data || data || {};
  const upcoming = stats.upcomingAppointments || stats.upcoming || [];
  const latest = stats.latestPrescription || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Patient dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Your care at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Completed appointments" value={stats.completedCount ?? stats.totalCompleted} />
        <Stat label="Cancelled appointments" value={stats.cancelledCount ?? stats.totalCancelled} />
        <Stat label="Medical records" value={stats.recordsCount ?? stats.totalRecords} />
        <Stat label="Prescriptions" value={stats.prescriptionCount} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">Next appointments</h2>
          <Link to="/patient/appointments" className="text-sm font-medium text-brand-700 hover:underline">
            View all
          </Link>
        </div>
        {upcoming.length ? (
          <div className="mt-4 space-y-3">
            {upcoming.slice(0, 3).map((appointment) => (
              <Link
                key={appointment._id}
                to={`/patient/appointments/${appointment._id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-700">
                    {appointment.doctor?.user?.name || appointment.doctorName || 'Doctor'}
                  </p>
                  <p className="text-sm text-slate-500">
                    {appointment.date} · {appointment.startTime}
                  </p>
                </div>
                <StatusBadge status={appointment.status} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState title="No upcoming appointments" description="Find a doctor and book a slot to get started." />
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">Latest prescription</h2>
        {latest ? (
          <div className="mt-3">
            <p className="text-sm text-slate-600">{latest.diagnosis || 'No diagnosis recorded'}</p>
            <Link
              to={`/patient/prescriptions/${latest._id}`}
              className="mt-3 inline-block rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-100"
            >
              Open prescription
            </Link>
          </div>
        ) : (
          <div className="mt-3">
            <EmptyState title="No prescriptions yet" description="Prescriptions appear here after completed appointments." />
          </div>
        )}
      </section>
    </div>
  );
}
