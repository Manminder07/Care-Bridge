// Developer B - booking form.
// Contract used with Dev B backend:
//   POST /api/appointments  body { doctor, date, startTime, endTime, reason, records: [ids] }
//   doctor is the DoctorProfile id from the public route.
// Dev A may pass their own SlotPicker component through the `SlotPickerComponent` prop.
import { useEffect, useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { apiMessage, useAsync } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { addDaysISO, todayISO } from '../../utils/query.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import RecordAttachChecklist from './RecordAttachChecklist.jsx';

function DefaultSlotGrid({ slots, selectedSlot, onSelectSlot }) {
  if (!slots.length) {
    return <EmptyState title="No slots for this day" description="Pick another date or check the doctor's availability." />;
  }
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {slots.map((slot) => {
        const selected = selectedSlot?.startTime === slot.startTime;
        return (
          <button
            key={slot.startTime}
            type="button"
            disabled={!slot.isAvailable}
            onClick={() => onSelectSlot(slot)}
            className={`rounded-lg border px-2 py-2 text-sm ${
              selected
                ? 'border-brand-600 bg-brand-600 text-white'
                : slot.isAvailable
                  ? 'border-slate-300 bg-white text-slate-700 hover:border-brand-400'
                  : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
            }`}
          >
            {slot.startTime}
          </button>
        );
      })}
    </div>
  );
}

export default function BookingForm({ doctorId, onBooked, SlotPickerComponent }) {
  const { showToast } = useToast();
  const [date, setDate] = useState(todayISO());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [selectedRecords, setSelectedRecords] = useState([]);
  const [busy, setBusy] = useState(false);

  const slotsRequest = useAsync(
    () => api.get(endpoints.doctors.slots(doctorId, date)),
    [doctorId, date],
  );
  const recordsRequest = useAsync(
    () => api.get(`${endpoints.records.my}?page=1&limit=50`),
    [],
  );

  useEffect(() => {
    setSelectedSlot(null);
  }, [date]);

  const submit = async (event) => {
    event.preventDefault();
    if (!selectedSlot) {
      showToast('Please choose an available slot', 'error');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post(endpoints.appointments.create, {
        doctor: doctorId,
        date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        reason: reason.trim(),
        records: selectedRecords,
      });
      showToast('Appointment booked', 'success');
      onBooked?.(data?.data);
    } catch (error) {
      showToast(apiMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  // Dev A may return either { data: { slots } } or a bare { slots } payload.
  const slotsPayload = slotsRequest.data?.data || slotsRequest.data || {};
  const slots = slotsPayload.slots || slotsPayload.data || [];
  const pickerProps = {
    doctorId,
    date,
    onDateChange: setDate,
    slots,
    selectedSlot,
    onSelectSlot: setSelectedSlot,
    loading: slotsRequest.loading,
    error: slotsRequest.error,
  };
  const Picker = SlotPickerComponent || DefaultSlotGrid;

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">1. Choose a date and slot</h2>
        <label className="mt-3 block text-sm">
          <span className="mb-1 block font-medium text-slate-700">Appointment date</span>
          <input
            type="date"
            value={date}
            min={todayISO()}
            max={addDaysISO(30)}
            onChange={(event) => setDate(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <div className="mt-4">
          {slotsRequest.loading && <LoadingSpinner label="Checking slots..." />}
          {slotsRequest.error ? (
            <ErrorMessage message={slotsRequest.error} onRetry={slotsRequest.reload} />
          ) : (
            <Picker {...pickerProps} />
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">2. Reason for the visit</h2>
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={3}
          placeholder="Briefly describe why you are booking"
          className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-800">3. Attach medical records (optional)</h2>
        <p className="mt-1 text-xs text-slate-500">The doctor will only see records attached to this appointment.</p>
        <div className="mt-3">
          {recordsRequest.loading && <LoadingSpinner label="Loading records..." />}
          {recordsRequest.error ? (
            <ErrorMessage message={recordsRequest.error} onRetry={recordsRequest.reload} />
          ) : (
            <RecordAttachChecklist
              records={recordsRequest.data?.data || []}
              selectedIds={selectedRecords}
              onChange={setSelectedRecords}
            />
          )}
        </div>
      </section>

      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? 'Booking...' : 'Book appointment'}
      </button>
    </form>
  );
}
