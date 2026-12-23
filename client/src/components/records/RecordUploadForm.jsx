// Developer B
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { apiMessage } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { RECORD_TYPES } from '../../utils/constants.js';
import { todayISO } from '../../utils/query.js';

const emptyForm = { title: '', type: 'Lab Report', recordDate: todayISO(), file: null };

export default function RecordUploadForm({ onUploaded }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.file) {
      showToast('Title and file are required', 'error');
      return;
    }
    const payload = new FormData();
    payload.append('title', form.title.trim());
    payload.append('type', form.type);
    payload.append('recordDate', form.recordDate);
    payload.append('file', form.file);

    setBusy(true);
    try {
      await api.post(endpoints.records.create, payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Record uploaded', 'success');
      setForm(emptyForm);
      event.target.reset();
      onUploaded?.();
    } catch (error) {
      showToast(apiMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="text-lg font-semibold text-slate-800">Upload a medical record</h2>
        <p className="text-xs text-slate-500">PDF, JPG or PNG up to 5 MB. Use fictional documents only.</p>
      </div>

      <label className="text-sm">
        <span className="mb-1 block font-medium text-slate-700">Title</span>
        <input
          value={form.title}
          onChange={(event) => update('title', event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
          placeholder="e.g. Complete blood count"
        />
      </label>

      <label className="text-sm">
        <span className="mb-1 block font-medium text-slate-700">Type</span>
        <select
          value={form.type}
          onChange={(event) => update('type', event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        >
          {RECORD_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <label className="text-sm">
        <span className="mb-1 block font-medium text-slate-700">Report date</span>
        <input
          type="date"
          value={form.recordDate}
          onChange={(event) => update('recordDate', event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>

      <label className="text-sm">
        <span className="mb-1 block font-medium text-slate-700">File</span>
        <input
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          onChange={(event) => update('file', event.target.files?.[0] || null)}
          className="w-full text-sm text-slate-600"
        />
      </label>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {busy ? 'Uploading...' : 'Upload record'}
        </button>
      </div>
    </form>
  );
}
