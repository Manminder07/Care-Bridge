// Developer B
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge.jsx';

export default function AppointmentCard({ appointment, basePath = '/patient/appointments' }) {
  const doctorName = appointment.doctor?.user?.name || appointment.doctorName || 'Doctor';
  const patientName = appointment.patient?.name || appointment.patientName || 'Patient';

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium text-slate-800">{doctorName}</p>
          {basePath.startsWith('/doctor') && <p className="text-sm text-slate-500">Patient: {patientName}</p>}
          {basePath.startsWith('/admin') && <p className="text-sm text-slate-500">Patient: {patientName}</p>}
          <p className="mt-1 text-sm text-slate-600">
            {appointment.date} · {appointment.startTime} - {appointment.endTime}
          </p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      {appointment.reason && <p className="mt-3 text-sm text-slate-600">Reason: {appointment.reason}</p>}

      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">Fee: Rs. {appointment.fee}</span>
        <Link
          to={`${basePath}/${appointment._id}`}
          className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-100"
        >
          View details
        </Link>
      </div>
    </article>
  );
}
