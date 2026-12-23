// Developer B
import { useEffect, useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { apiMessage } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import MedicineList from './MedicineList.jsx';

const emptyMedicine = { name: '', dosage: '', frequency: '', duration: '' };
const emptyForm = { diagnosis: '', advice: '', followUpDate: '', medicines: [{ ...emptyMedicine }] };

export default function PrescriptionForm({ appointmentId, prescriptionId, onSaved }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(prescriptionId));

  useEffect(() => {
    if (!prescriptionId) return;
    let active = true;
    setLoading(true);
    api
      .get(endpoints.prescriptions.byId(prescriptionId))
      .then(({ data }) => {
        if (!active) return;
        const prescription = data?.data || {};
        setForm({
          diagnosis: prescription.diagnosis || '',
          advice: prescription.advice || '',
          followUpDate: prescription.followUpDate || '',
          medicines: prescription.medicines?.length ? prescription.medicines : [{ ...emptyMedicine }],
        });
      })
      .catch((error) => showToast(apiMessage(error), 'error'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [prescriptionId, showToast]);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateMedicine = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      medicines: prev.medicines.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const medicines = form.medicines.filter((item) => item.name.trim());
    if (!medicines.length) {
      showToast('Add at least one medicine', 'error');
      return;
    }
    setBusy(true);
    try {
      if (prescriptionId) {
        await api.put(endpoints.prescriptions.byId(prescriptionId), { ...form, medicines });
      } else {
        await api.post(endpoints.appointments.prescription(appointmentId), { ...form, medicines });
      }
      showToast(prescriptionId ? 'Prescription updated' : 'Prescription created', 'success');
      onSaved?.();
    } catch (error) {
      showToast(apiMessage(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="py-6 text-sm text-slate-500">Loading prescription...</p>;

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          {prescriptionId ? 'Edit prescription' : 'Write prescription'}
        </h2>
        <p className="text-xs text-slate-500">Only available after the appointment is completed.</p>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block font-medium text-slate-700">Diagnosis</span>
        <textarea
          value={form.diagnosis}
          onChange={(event) => updateField('diagnosis', event.target.value)}
          rows={2}
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </label>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium text-slate-700">Medicines</h3>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({ ...prev, medicines: [...prev.medicines, { ...emptyMedicine }] }))
            }
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            + Add medicine
          </button>
        </div>
        <div className="space-y-3">
          {form.medicines.map((medicine, index) => (
            <div key={index} className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-4">
              {['name', 'dosage', 'frequency', 'duration'].map((key) => (
                <input
                  key={key}
                  value={medicine[key]}
                  onChange={(event) => updateMedicine(index, key, event.target.value)}
                  placeholder={key[0].toUpperCase() + key.slice(1)}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                />
              ))}
              {form.medicines.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      medicines: prev.medicines.filter((_, i) => i !== index),
                    }))
                  }
                  className="text-left text-xs text-rose-600 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-700">Advice</span>
          <textarea
            value={form.advice}
            onChange={(event) => updateField('advice', event.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-700">Follow-up date</span>
          <input
            type="date"
            value={form.followUpDate}
            onChange={(event) => updateField('followUpDate', event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
      </div>

      <div className="rounded-lg border border-slate-200 p-3">
        <h3 className="mb-2 text-sm font-medium text-slate-700">Preview</h3>
        <MedicineList medicines={form.medicines.filter((item) => item.name.trim())} />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? 'Saving...' : prescriptionId ? 'Update prescription' : 'Save prescription'}
      </button>
    </form>
  );
}
