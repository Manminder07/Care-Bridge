// Developer A - Admin User Management (search, role filter, block/unblock)
import { useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { apiMessage, useAsync } from '../../hooks/useApi.js';
import { buildQuery, unwrapList } from '../../utils/query.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import SearchFilterBar from '../../components/common/SearchFilterBar.jsx';

export default function AdminUsers() {
  const { showToast } = useToast();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [targetUser, setTargetUser] = useState(null);
  const [busy, setBusy] = useState(false);

  const { loading, data, error, reload } = useAsync(
    () => api.get(`${endpoints.admin.users}${buildQuery({ q, role, page, limit: 10 })}`),
    [q, role, page]
  );

  const { items: users, pagination } = unwrapList(data?.data || data);

  const handleToggleBlock = async () => {
    if (!targetUser) return;
    setBusy(true);
    try {
      await api.patch(endpoints.admin.userStatus(targetUser._id), {
        isBlocked: !targetUser.isBlocked,
      });
      showToast(
        targetUser.isBlocked ? 'User unblocked' : 'User blocked',
        'success'
      );
      setTargetUser(null);
      reload();
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Manage Users
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Search registered users, filter by role, and block or unblock accounts.
        </p>
      </div>

      <SearchFilterBar
        value={q}
        onChange={(val) => {
          setQ(val);
          setPage(1);
        }}
        placeholder="Search by user name or email..."
      >
        <div className="flex flex-wrap gap-2">
          {['', 'patient', 'doctor', 'admin'].map((r) => (
            <button
              key={r || 'all'}
              type="button"
              onClick={() => {
                setRole(r);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold capitalize ${
                role === r
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {r || 'All Roles'}
            </button>
          ))}
        </div>
      </SearchFilterBar>

      {loading && <LoadingSpinner label="Loading users..." />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!loading && !error && !users.length && (
        <EmptyState title="No users found" description="Try adjusting your search or role filter." />
      )}

      {!loading && !error && users.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-[#0f131c] text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                    {u.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{u.email}</td>
                  <td className="px-4 py-3 capitalize text-slate-700 dark:text-slate-300">
                    {u.role}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        u.isBlocked
                          ? 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400'
                          : 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => setTargetUser(u)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                          u.isBlocked
                            ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                            : 'border-rose-300 dark:border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10'
                        }`}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination pagination={pagination} onChange={setPage} />

      <ConfirmDialog
        open={Boolean(targetUser)}
        title={targetUser?.isBlocked ? 'Unblock user?' : 'Block user?'}
        message={
          targetUser?.isBlocked
            ? `Allow ${targetUser?.name} to log in and use CareBridge again?`
            : `Blocking ${targetUser?.name} will immediately block login and invalidate active tokens.`
        }
        confirmLabel={targetUser?.isBlocked ? 'Unblock' : 'Block User'}
        danger={!targetUser?.isBlocked}
        busy={busy}
        onConfirm={handleToggleBlock}
        onCancel={() => setTargetUser(null)}
      />
    </div>
  );
}
