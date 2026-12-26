// Developer A - Admin Specializations Master Data CRUD (Module 3)
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { apiMessage, useAsync } from '../../hooks/useApi.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

export default function AdminSpecializations() {
  const { showToast } = useToast();
  const { loading, data, error, reload } = useAsync(
    () => api.get(endpoints.specializations.list),
    []
  );

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const specializations = data?.data?.data || data?.data || [];

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const payload = { name: name.trim(), description: description.trim() };
      if (editingId) {
        await api.put(endpoints.specializations.byId(editingId), payload);
        showToast('Specialization updated', 'success');
      } else {
        await api.post(endpoints.specializations.list, payload);
        showToast('Specialization created', 'success');
      }
      resetForm();
      reload();
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(endpoints.specializations.byId(deleteTarget._id));
      showToast('Specialization deleted', 'success');
      setDeleteTarget(null);
      reload();
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Manage Specializations
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Create, edit, and manage medical specialties. Specialties assigned to doctors cannot be deleted.
        </p>
      </div>

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? 'Edit Specialization' : 'Add Specialization'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-500 hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Name
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cardiologist"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Description
            </span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Heart & cardiovascular care"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs disabled:opacity-50"
        >
          {saving ? 'Saving...' : editingId ? 'Update Specialization' : 'Create Specialization'}
        </button>
      </form>

      {loading && <LoadingSpinner label="Loading specializations..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && !specializations.length && (
        <EmptyState title="No specializations yet" description="Add your first medical specialty above." />
      )}

      {!loading && !error && specializations.length > 0 && (
        <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          {specializations.map((spec) => (
            <div
              key={spec._id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                  {spec.name}
                </h3>
                {spec.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {spec.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(spec._id);
                    setName(spec.name);
                    setDescription(spec.description || '');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-emerald-500/50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(spec)}
                  className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-500/40 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        message="This cannot be undone. Specializations currently used by any doctor cannot be deleted."
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
