// Developer A - Admin Doctor Verification Queue matching Stitch Option 2 (Module 4 & 11)
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { apiMessage, useAsync } from '../../hooks/useApi.js';
import { buildQuery, unwrapList } from '../../utils/query.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const TABS = ['Pending', 'Approved', 'Rejected', ''];

export default function AdminDoctors() {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const { loading, data, error, reload } = useAsync(
    () =>
      api.get(
        `${endpoints.admin.doctors}${buildQuery({
          verificationStatus: statusFilter,
          page,
          limit: 10,
        })}`
      ),
    [statusFilter, page]
  );

  const { items: doctors, pagination } = unwrapList(data?.data || data);

  const handleApprove = async (doctorId) => {
    setBusyId(doctorId);
    try {
      await api.patch(endpoints.admin.verifyDoctor(doctorId), {
        verificationStatus: 'Approved',
      });
      showToast('Doctor approved', 'success');
      reload();
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    if (!rejectionReason.trim()) {
      showToast('Please enter a rejection reason', 'error');
      return;
    }
    setBusyId(rejectTarget._id);
    try {
      await api.patch(endpoints.admin.verifyDoctor(rejectTarget._id), {
        verificationStatus: 'Rejected',
        rejectionReason: rejectionReason.trim(),
      });
      showToast('Doctor rejected', 'success');
      setRejectTarget(null);
      setRejectionReason('');
      reload();
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Doctor Verification Queue
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Inspect medical license documents and approve or reject clinician onboarding.
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab || 'all'}
              type="button"
              onClick={() => {
                setStatusFilter(tab);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                active
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-400 hover:border-slate-300'
              }`}
            >
              {tab || 'All Doctors'}
            </button>
          );
        })}
      </div>

      {loading && <LoadingSpinner label="Loading verification queue..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && !doctors.length && (
        <EmptyState
          title="No doctors in this queue"
          description="Try switching status tabs above."
        />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="space-y-3">
          {doctors.map((doctor) => (
            <article
              key={doctor._id}
              className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {doctor.user?.name || 'Doctor'}
                  </h2>
                  <StatusBadge status={doctor.verificationStatus} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {doctor.user?.email} • {doctor.specialization?.name || 'Specialization'} ·{' '}
                  {doctor.qualification || '-'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {doctor.clinicName || '-'} ({doctor.city || '-'}) · {doctor.experienceYears ?? 0} yrs · Fee Rs.{' '}
                  {doctor.fee ?? 0}
                </p>
                {doctor.rejectionReason && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    Rejection reason: {doctor.rejectionReason}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {doctor.license?.url ? (
                  <a
                    href={doctor.license.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:border-cyan-500/50"
                  >
                    <span className="material-symbols-outlined text-[16px]">description</span>
                    View License
                  </a>
                ) : (
                  <span className="text-xs text-slate-400 px-2">No license uploaded</span>
                )}

                {doctor.verificationStatus !== 'Approved' && (
                  <button
                    type="button"
                    disabled={busyId === doctor._id}
                    onClick={() => handleApprove(doctor._id)}
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-semibold disabled:opacity-50"
                  >
                    Approve
                  </button>
                )}

                {doctor.verificationStatus !== 'Rejected' && (
                  <button
                    type="button"
                    disabled={busyId === doctor._id}
                    onClick={() => {
                      setRejectTarget(doctor);
                      setRejectionReason('');
                    }}
                    className="px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-500/40 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    Reject
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onChange={setPage} />

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title={`Reject ${rejectTarget?.user?.name || 'doctor'}?`}
        message="Provide a clear reason so the doctor knows what to fix."
        confirmLabel="Reject Doctor"
        busy={Boolean(busyId)}
        onConfirm={handleReject}
        onCancel={() => setRejectTarget(null)}
      >
        <textarea
          rows={3}
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          placeholder="e.g., License document is blurry or missing registration number"
          className="mt-3 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm"
        />
      </ConfirmDialog>
    </div>
  );
}
