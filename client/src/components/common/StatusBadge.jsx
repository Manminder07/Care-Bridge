const styles = {
  Booked: 'bg-sky-100 text-sky-700',
  Confirmed: 'bg-emerald-100 text-emerald-700',
  Completed: 'bg-slate-200 text-slate-700',
  Cancelled: 'bg-rose-100 text-rose-700',
  NoShow: 'bg-amber-100 text-amber-700',
  Pending: 'bg-amber-100 text-amber-700',
  Approved: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-rose-100 text-rose-700',
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[status] || 'bg-slate-100 text-slate-600'
      }`}
    >
      {status}
    </span>
  );
}
