// Developer B
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAsync } from '../../hooks/useApi.js';
import BookingForm from '../../components/appointments/BookingForm.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  // Dev A owns the doctor profile page/API; this just confirms the doctor exists.
  const { loading, data, error, reload } = useAsync(
    () => api.get(endpoints.doctors.byId(doctorId)),
    [doctorId],
  );

  const handleBooked = (appointment) => {
    if (appointment?._id) navigate(`/patient/appointments/${appointment._id}`);
    else navigate('/patient/appointments');
  };

  if (loading) return <LoadingSpinner label="Loading doctor..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const doctor = data?.data || {};
  const name = doctor.user?.name || doctor.name || 'Doctor';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Book an appointment</h1>
        <p className="mt-1 text-sm text-slate-500">
          with {name}
          {doctor.specialization?.name ? ` · ${doctor.specialization.name}` : ''}
        </p>
      </div>
      <BookingForm doctorId={doctorId} onBooked={handleBooked} />
    </div>
  );
}
