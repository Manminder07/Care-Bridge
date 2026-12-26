// Developer A - Admin Dashboard matching Stitch Option 2 KPIs (Module 11)
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

function KpiCard({ label, value, icon, accent = 'emerald' }) {
  const accentMap = {
    emerald: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
    cyan: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-600 dark:text-cyan-400',
    amber: 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400',
  };

  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${accentMap[accent]}`}>
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </div>
      </div>
      <div className="mt-4 font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
        {value ?? 0}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { loading, data, error, reload } = useAsync(() => api.get(endpoints.admin.stats), []);

  if (loading) return <LoadingSpinner label="Loading platform statistics..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const stats = data?.data?.data || data?.data || {};
  const byStatus = stats.appointmentsByStatus || {};

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Admin Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Platform metrics, pending doctor verifications, and appointment breakdown.
          </p>
        </div>
        <Link
          to="/admin/doctors"
          className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-colors"
        >
          Review Pending Doctors
        </Link>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="Total Patients" value={stats.totalPatients} icon="groups" accent="cyan" />
        <KpiCard label="Total Doctors" value={stats.totalDoctors} icon="verified" accent="emerald" />
        <KpiCard
          label="Pending Verifications"
          value={stats.pendingVerifications ?? stats.pendingDoctors}
          icon="pending_actions"
          accent="amber"
        />
        <KpiCard
          label="Total Appointments"
          value={stats.totalAppointments}
          icon="event_available"
          accent="cyan"
        />
      </section>

      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Appointments by Status
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {['Booked', 'Confirmed', 'Completed', 'Cancelled', 'NoShow'].map((status) => (
            <div
              key={status}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090d16] p-4 space-y-2"
            >
              <StatusBadge status={status} />
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {byStatus[status] ?? 0}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to: '/admin/doctors', label: 'Doctor Verification Queue', desc: 'Inspect licenses & approve doctors' },
          { to: '/admin/users', label: 'Manage Users', desc: 'Search accounts and block/unblock' },
          { to: '/admin/specializations', label: 'Specializations', desc: 'Manage medical specialties' },
          { to: '/admin/appointments', label: 'All Appointments', desc: 'Inspect platform bookings' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-emerald-500/50 transition-colors"
          >
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{item.label}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
