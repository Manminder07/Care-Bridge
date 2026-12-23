// Developer B
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { apiMessage } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

export default function RecordCard({ record, canDelete = true, onDeleted }) {
  const { showToast } = useToast();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(endpoints.records.byId(record._id));
      showToast('Record deleted', 'success');
      setConfirming(false);
      onDeleted?.();
    } catch (error) {
      showToast(apiMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-medium text-slate-800">{record.title}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {record.type} · {record.recordDate || 'No date'}
          </p>
        </div>
        <div className="flex gap-2">
          {record.file?.url && (
            <a
              href={record.file.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              Open
            </a>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm text-rose-600 hover:bg-rose-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete this record?"
        message="The file will also be removed from storage. A record attached to an upcoming appointment cannot be deleted."
        confirmLabel="Delete record"
        busy={busy}
        onCancel={() => setConfirming(false)}
        onConfirm={remove}
      />
    </article>
  );
}
