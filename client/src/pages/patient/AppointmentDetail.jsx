// Developer B
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { apiMessage, useAsync } from '../../hooks/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import StatusActions from '../../components/appointments/StatusActions.jsx';
import RecordAttachChecklist from '../../components/appointments/RecordAttachChecklist.jsx';
import RecordCard from '../../components/records/RecordCard.jsx';

export default function AppointmentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [selectedRecords, setSelectedRecords] = useState([]);
  const [sharing, setSharing] = useState(false);

  const { loading, data, error, reload, setState } = useAsync(
    () => api.get(endpoints.appointments.byId(id)),
    [id],
  );

  const appointment = data?.data;
  const attachedIds = (appointment?.sharedRecords || []).map((record) =>
    typeof record === 'string' ? record : record._id,
  );

  const recordsRequest = useAsync(
    async () => {
      if (!attachedIds.length) return [];
      const responses = await Promise.all(
        attachedIds.map((recordId) => api.get(endpoints.records.byId(recordId))),
      );
      return responses.map((response) => response.data?.data).filter(Boolean);
    },
    [attachedIds.join(',')],
  );

  const recordsRequestForPatient = useAsync(
    () => api.get(`${endpoints.records.my}?page=1&limit=50`),
    [],
  );

  const share = async () => {
    setSharing(true);
    try {
      await api.patch(endpoints.appointments.shareRecords(id), { records: selectedRecords });
      showToast('Records shared with the doctor', 'success');
      reload();
    } catch (error) {
      showToast(apiMessage(error), 'error');
    } finally {
      setSharing(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading appointment..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!appointment) return <ErrorMessage message="Appointment not found" />;

  const isDoctor = user?.role === 'doctor';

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
        <p><span className="font-medium text-slate-700">Doctor:</span> {appointment.doctor?.user?.name || appointment.doctorName || '-'}</p>
        <p><span className="font-medium text-slate-700">Fee:</span> Rs. {appointment.fee}</p>
        {appointment.reason && <p><span className="font-medium text-slate-700">Reason:</span> {appointment.reason}</p>}
        {appointment.cancelReason && (
          <p><span className="font-medium text-slate-700">Cancelled:</span> {appointment.cancelReason}</p>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">Actions</h2>
        <div className="mt-3">
          <StatusActions
            appointment={appointment}
            role={user?.role}
            onChanged={() => reload()}
          />
        </div>
        {appointment.status === 'Completed' && !isDoctor && (
          <Link
            to={`/patient/reviews/${id}`}
            className="mt-3 inline-block rounded-lg border border-brand-200 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            Write a review
          </Link>
        )}
        {appointment.status === 'Completed' && isDoctor && (
          <Link
            to={`/doctor/prescription/${id}`}
            className="mt-3 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Write prescription
          </Link>
        )}
      </section>

      {!isDoctor && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-800">Attach records</h2>
          <p className="mt-1 text-xs text-slate-500">
            Only records attached here are visible to this doctor for this appointment.
          </p>
          <div className="mt-3">
            {recordsRequestForPatient.loading && <LoadingSpinner label="Loading records..." />}
            {recordsRequestForPatient.error ? (
              <ErrorMessage message={recordsRequestForPatient.error} onRetry={recordsRequestForPatient.reload} />
            ) : (
              <RecordAttachChecklist
                records={recordsRequestForPatient.data?.data || []}
                selectedIds={selectedRecords}
                onChange={setSelectedRecords}
              />
            )}
          </div>
          <button
            type="button"
            onClick={share}
            disabled={sharing}
            className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {sharing ? 'Sharing...' : 'Share selected records'}
          </button>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">Shared records</h2>
        <div className="mt-3 space-y-3">
          {recordsRequest.loading && <LoadingSpinner label="Loading shared records..." />}
          {recordsRequest.error && <ErrorMessage message={recordsRequest.error} onRetry={recordsRequest.reload} />}
          {!recordsRequest.loading && !recordsRequest.error && !recordsRequest.data?.length && (
            <p className="text-sm text-slate-500">No records attached to this appointment.</p>
          )}
          {(recordsRequest.data || []).map((record) => (
            <RecordCard key={record._id} record={record} canDelete={false} />
          ))}
        </div>
      </section>
    </div>
  );
}
