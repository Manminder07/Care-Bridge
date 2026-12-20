// Developer B
export default function MedicineList({ medicines = [] }) {
  if (!medicines.length) return <p className="text-sm text-slate-500">No medicines listed.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-2">Medicine</th>
            <th className="px-3 py-2">Dosage</th>
            <th className="px-3 py-2">Frequency</th>
            <th className="px-3 py-2">Duration</th>
          </tr>
        </thead>
        <tbody>
          {medicines.map((medicine, index) => (
            <tr key={`${medicine.name}-${index}`} className="border-t border-slate-100">
              <td className="px-3 py-2 font-medium text-slate-700">{medicine.name}</td>
              <td className="px-3 py-2 text-slate-600">{medicine.dosage || '-'}</td>
              <td className="px-3 py-2 text-slate-600">{medicine.frequency || '-'}</td>
              <td className="px-3 py-2 text-slate-600">{medicine.duration || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
