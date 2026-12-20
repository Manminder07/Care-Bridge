// Developer B - patient selects which records to attach to an appointment.
export default function RecordAttachChecklist({ records = [], selectedIds = [], onChange }) {
  const toggle = (id) => {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    onChange(next);
  };

  if (!records.length) {
    return <p className="text-sm text-slate-500">No records uploaded yet. Upload one from Medical Records first.</p>;
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {records.map((record) => (
        <label
          key={record._id}
          className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
        >
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-brand-600"
            checked={selectedIds.includes(record._id)}
            onChange={() => toggle(record._id)}
          />
          <span>
            <span className="block font-medium text-slate-700">{record.title}</span>
            <span className="text-xs text-slate-500">
              {record.type} · {record.recordDate || 'No date'}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}
