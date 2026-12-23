// Developer B - doctor lifecycle actions and patient cancellation.
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { apiMessage } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

const ACTION_LABELS = {
  confirm: 'Confirm appointment',
  complete: 'Mark completed',
  noShow: 'Mark no-show',
  cancel: 'Cancel appointment',
};

export default function StatusActions({ appointment, role, onChanged }) {
  const { showToast } = useToast();
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const status = appointment.status;
  const isDoctor = role === 'doctor';
  const canConfirm = isDoctor && status === 'Booked';
  const canComplete = isDoctor && status === 'Confirmed';
  const canNoShow = isDoctor && status === 'Confirmed';
  const canCancel = isDoctor
    ? ['Booked', 'Confirmed'].includes(status)
    : ['Booked', 'Confirmed'].includes(status);

  if (!canConfirm && !canComplete && !canNoShow && !canCancel) return null;

  const submit = async () => {
    if (!action) return;
    if (action === 'cancel' && !reason.trim()) {
      showToast('A cancellation reason is required', 'error');
      return;
    }
    setBusy(true);
    try {
      const url = endpoints.appointments[action](appointment._id);
      await api.patch(url, action === 'cancel' ? { reason: reason.trim() } : {});
      showToast(`${ACTION_LABELS[action]} done`, 'success');
      setAction(null);
      setReason('');
      onChanged?.();
    } catch (error) {
      showToast(apiMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const available = [
    canConfirm && { key: 'confirm', label: 'Confirm', style: 'bg-emerald-600 hover:bg-emerald-700' },
    canComplete && { key: 'complete', label: 'Complete', style: 'bg-brand-600 hover:bg-brand-700' },
    canNoShow && { key: 'noShow', label: 'No-show', style: 'bg-amber-600 hover:bg-amber-700' },
    canCancel && { key: 'cancel', label: 'Cancel', style: 'bg-rose-600 hover:bg-rose-700' },
  ].filter(Boolean);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {available.map(({ key, label, style }) => (
          <button
            key={key}
            type="button"
            onClick={() => setAction(key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${style}`}
          >
            {label}
          </button>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(action)}
        title={action ? ACTION_LABELS[action] : ''}
        message={
          action === 'cancel'
            ? 'Please provide a reason. This action cannot be undone.'
            : 'This will update the appointment status. Continue?'
        }
        confirmLabel={action ? ACTION_LABELS[action] : 'Confirm'}
        busy={busy}
        onCancel={() => {
          setAction(null);
          setReason('');
        }}
        onConfirm={submit}
      >
        {action === 'cancel' && (
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            placeholder="Cancellation reason"
            className="mt-3 w-full rounded-lg border border-slate-300 p-2 text-sm"
          />
        )}
      </ConfirmDialog>
    </div>
  );
}
