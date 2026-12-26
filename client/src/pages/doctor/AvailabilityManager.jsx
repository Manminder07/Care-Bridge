// Developer A - Doctor Weekly Availability & Leave Dates Manager (Module 5)
import { useEffect, useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { apiMessage, useAsync } from '../../hooks/useApi.js';
import { SLOT_DURATIONS } from '../../utils/constants.js';
import { todayISO } from '../../utils/query.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DEFAULT_SCHEDULE = DAY_NAMES.map((_, day) => ({
  day,
  isWorking: day >= 1 && day <= 5,
  startTime: '10:00',
  endTime: '13:00',
}));

export default function AvailabilityManager() {
  const { showToast } = useToast();
  const { loading, data, error, reload } = useAsync(() => api.get(endpoints.availability.my), []);

  const [slotDuration, setSlotDuration] = useState(30);
  const [weeklySchedule, setWeeklySchedule] = useState(DEFAULT_SCHEDULE);
  const [leaves, setLeaves] = useState([]);
  const [leaveDate, setLeaveDate] = useState(todayISO());
  const [leaveReason, setLeaveReason] = useState('');
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [addingLeave, setAddingLeave] = useState(false);
  const [leaveToDelete, setLeaveToDelete] = useState(null);
  const [deletingLeave, setDeletingLeave] = useState(false);

  useEffect(() => {
    const avail = data?.data?.data || data?.data;
    if (!avail) return;
    if (avail.slotDuration) setSlotDuration(avail.slotDuration);
    if (Array.isArray(avail.weeklySchedule) && avail.weeklySchedule.length === 7) {
      setWeeklySchedule(avail.weeklySchedule);
    }
    if (Array.isArray(avail.leaves)) {
      setLeaves(avail.leaves);
    }
  }, [data]);

  const updateDay = (dayIndex, patch) => {
    setWeeklySchedule((prev) =>
      prev.map((row) => (row.day === dayIndex ? { ...row, ...patch } : row))
    );
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    for (const row of weeklySchedule) {
      if (row.isWorking && row.startTime >= row.endTime) {
        showToast(`${DAY_NAMES[row.day]}: start time must be before end time`, 'error');
        return;
      }
    }
    setSavingSchedule(true);
    try {
      await api.put(endpoints.availability.set, {
        slotDuration: Number(slotDuration),
        weeklySchedule,
      });
      await reload();
      showToast('Weekly availability saved', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleAddLeave = async (e) => {
    e.preventDefault();
    if (!leaveDate) return;
    setAddingLeave(true);
    try {
      await api.post(endpoints.availability.leaves, {
        date: leaveDate,
        reason: leaveReason.trim(),
      });
      setLeaveReason('');
      await reload();
      showToast('Leave date added', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setAddingLeave(false);
    }
  };

  const handleRemoveLeave = async () => {
    if (!leaveToDelete) return;
    setDeletingLeave(true);
    try {
      await api.delete(endpoints.availability.removeLeave(leaveToDelete._id));
      setLeaveToDelete(null);
      await reload();
      showToast('Leave date removed', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setDeletingLeave(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading availability..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Availability &amp; Leave Days
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure your weekly consultation hours, slot duration, and blocked leave dates.
        </p>
      </div>

      {/* Weekly Schedule Form */}
      <form
        onSubmit={handleSaveSchedule}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Weekly Schedule
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Slot Duration:
            </span>
            {SLOT_DURATIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setSlotDuration(mins)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                  Number(slotDuration) === mins
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {weeklySchedule.map((row) => (
            <div
              key={row.day}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <label className="flex items-center gap-3 w-40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(row.isWorking)}
                  onChange={(e) => updateDay(row.day, { isWorking: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {DAY_NAMES[row.day]}
                </span>
              </label>

              {row.isWorking ? (
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="time"
                    value={row.startTime || '10:00'}
                    onChange={(e) => updateDay(row.day, { startTime: e.target.value })}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                  <span className="text-slate-400">to</span>
                  <input
                    type="time"
                    value={row.endTime || '13:00'}
                    onChange={(e) => updateDay(row.day, { endTime: e.target.value })}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </div>
              ) : (
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  Day Off
                </span>
              )}
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={savingSchedule}
          className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm disabled:opacity-50"
        >
          {savingSchedule ? 'Saving...' : 'Save Weekly Schedule'}
        </button>
      </form>

      {/* Leave Dates */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Leave Dates
        </h2>

        <form onSubmit={handleAddLeave} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <label className="sm:col-span-4 block text-sm">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Date
            </span>
            <input
              type="date"
              required
              min={todayISO()}
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm"
            />
          </label>
          <label className="sm:col-span-6 block text-sm">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Reason (optional)
            </span>
            <input
              type="text"
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              placeholder="Medical conference / Personal leave"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={addingLeave}
            className="sm:col-span-2 py-2 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm disabled:opacity-50"
          >
            {addingLeave ? 'Adding...' : 'Add Leave'}
          </button>
        </form>

        {leaves.length ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            {leaves.map((leave) => (
              <div
                key={leave._id || leave.date}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {leave.date}
                  </span>
                  {leave.reason && (
                    <span className="ml-3 text-xs text-slate-500 dark:text-slate-400">
                      {leave.reason}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setLeaveToDelete(leave)}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No leave dates added"
            description="Patients can book across all your active working days."
          />
        )}
      </section>

      <ConfirmDialog
        open={Boolean(leaveToDelete)}
        title="Remove leave date?"
        message={`Make ${leaveToDelete?.date} available for patient bookings again?`}
        confirmLabel="Remove Leave"
        busy={deletingLeave}
        onConfirm={handleRemoveLeave}
        onCancel={() => setLeaveToDelete(null)}
      />
    </div>
  );
}
