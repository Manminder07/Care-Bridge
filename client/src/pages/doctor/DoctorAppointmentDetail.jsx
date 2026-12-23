// Developer B
import { Link, useParams } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import StatusActions from '../../components/appointments/StatusActions.jsx';
import RecordCard from '../../components/records/RecordCard.jsx';

export default function DoctorAppointmentDetail() {
  const { id } = useParams();

  const { loading, data, error, reload } = useAsync(
    () => api.get(endpoints.appointments.byId(id)),
    [id],
  );

  const appointment = data?.data;
  const attachedIds = (appointment?.sharedRecords || []).map((record) =>
    typeof record === 'string' ? record : record._id,
  );

  const shared = useAsync(
    async () => {
      if (!attachedIds.length) return [];
      const responses = await Promise.all(
        attachedIds.map((recordId) => api.get(endpoints.records.byId(recordId))),
      );
      return responses.map((response) => response.data?.data).filter(Boolean);
    },
    [attachedIds.join(',')],
  );

  if (loading) return <LoadingSpinner label="Loading appointment..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!appointment) return <ErrorMessage message="Appointment not found" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Appointment detail</h1>
          <p className="mt-1 text-sm text-slate-500">
            {appointment.date} · {appointment.startTime} - {appointment.endTime}
          </p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 text-sm">
        <p><span className="font-medium text-slate-700">Patient:</span> {appointment.patient?.name || appointment.patientName || '-'}</p>
        <p><span className="font-medium text-slate-700">Fee:</span> Rs. {appointment.fee}</p>
        {appointment.reason && <p><span className="font-medium text-slate-700">Reason:</span> {appointment.reason}</p>}
        {appointment.cancelReason && (
          <p><span className="font-medium text-slate-700">Cancelled:</span> {appointment.cancelReason}</p>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">Appointment actions</h2>
        <div className="mt-3">
          <StatusActions appointment={appointment} role="doctor" onChanged={reload} />
        </div>
        {appointment.status === 'Completed' && (
          <Link
            to={`/doctor/prescription/${id}`}
            className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Write prescription
          </Link>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">Records shared by the patient</h2>
        <div className="mt-3 space-y-3">
          {shared.loading && <LoadingSpinner label="Loading shared records..." />}
          {shared.error && <ErrorMessage message={shared.error} onRetry={shared.reload} />}
          {!shared.loading && !shared.error && !shared.data?.length && (
            <p className="text-sm text-slate-500">No records have been attached to this appointment.</p>
          )}
          {(shared.data || []).map((record) => (
            <RecordCard key={record._id} record={record} canDelete={false} />
          ))}
        </div>
      </section>
    </div>
  );
}
