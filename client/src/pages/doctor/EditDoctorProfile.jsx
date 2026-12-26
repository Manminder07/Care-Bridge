// Developer A - Doctor Profile & License Upload (Module 2 & 4)
import { useEffect, useState } from 'react';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { apiMessage, useAsync } from '../../hooks/useApi.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

export default function EditDoctorProfile() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const specsRequest = useAsync(() => api.get(endpoints.specializations.list), []);
  const meRequest = useAsync(() => api.get(endpoints.auth.me), []);

  const [form, setForm] = useState({
    specialization: '',
    qualification: '',
    experienceYears: 0,
    fee: 500,
    clinicName: '',
    city: '',
    bio: '',
    languagesText: 'English',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingLicense, setUploadingLicense] = useState(false);

  const doctorProfile =
    meRequest.data?.data?.doctorProfile ||
    meRequest.data?.data?.data?.doctorProfile ||
    user?.doctorProfile ||
    null;

  useEffect(() => {
    if (!doctorProfile) return;
    setForm({
      specialization:
        doctorProfile.specialization?._id || doctorProfile.specialization || '',
      qualification: doctorProfile.qualification || '',
      experienceYears: doctorProfile.experienceYears ?? 0,
      fee: doctorProfile.fee ?? 0,
      clinicName: doctorProfile.clinicName || '',
      city: doctorProfile.city || '',
      bio: doctorProfile.bio || '',
      languagesText: Array.isArray(doctorProfile.languages)
        ? doctorProfile.languages.join(', ')
        : 'English',
    });
  }, [doctorProfile]);

  const specializations =
    specsRequest.data?.data?.data || specsRequest.data?.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.specialization) {
      showToast('Please select a specialization', 'error');
      return;
    }
    setSaving(true);
    try {
      const languages = form.languagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await api.put(endpoints.doctors.profile, {
        specialization: form.specialization,
        qualification: form.qualification.trim(),
        experienceYears: Number(form.experienceYears),
        fee: Number(form.fee),
        clinicName: form.clinicName.trim(),
        city: form.city.trim(),
        bio: form.bio.trim(),
        languages,
      });
      await Promise.all([meRequest.reload(), refreshUser()]);
      showToast('Doctor profile saved', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLicenseUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('license', file);
    setUploadingLicense(true);
    try {
      await api.put(endpoints.doctors.license, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await Promise.all([meRequest.reload(), refreshUser()]);
      showToast('License document uploaded for verification', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setUploadingLicense(false);
      e.target.value = '';
    }
  };

  if (specsRequest.loading || meRequest.loading) {
    return <LoadingSpinner label="Loading doctor profile..." />;
  }
  if (specsRequest.error) {
    return <ErrorMessage message={specsRequest.error} onRetry={specsRequest.reload} />;
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm text-slate-900 dark:text-slate-100';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Doctor Profile &amp; Verification
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete your clinical credentials and upload your medical license for admin approval.
          </p>
        </div>
        {doctorProfile?.verificationStatus && (
          <StatusBadge status={doctorProfile.verificationStatus} />
        )}
      </div>

      {doctorProfile?.verificationStatus === 'Rejected' && doctorProfile.rejectionReason && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300"
        >
          <strong>Verification rejected:</strong> {doctorProfile.rejectionReason}
        </div>
      )}

      {/* License Upload Card */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Medical License Document
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Accepted formats: PDF, JPG, PNG (max 5 MB). Required before appearing in public search.
          </p>
          {doctorProfile?.license?.url && (
            <a
              href={doctorProfile.license.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline pt-1"
            >
              <span className="material-symbols-outlined text-[16px]">description</span>
              View uploaded license
            </a>
          )}
        </div>

        <label className="cursor-pointer px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-semibold transition-colors">
          {uploadingLicense ? 'Uploading...' : doctorProfile?.license?.url ? 'Replace License' : 'Upload License'}
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png"
            disabled={uploadingLicense}
            onChange={handleLicenseUpload}
            className="hidden"
          />
        </label>
      </section>

      {/* Clinical Details Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Clinical Credentials
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Specialization
            </span>
            <select
              required
              value={form.specialization}
              onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
              className={inputClass}
            >
              <option value="">Select specialization</option>
              {Array.isArray(specializations) &&
                specializations.map((spec) => (
                  <option key={spec._id} value={spec._id}>
                    {spec.name}
                  </option>
                ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Qualification
            </span>
            <input
              type="text"
              required
              value={form.qualification}
              onChange={(e) => setForm((f) => ({ ...f, qualification: e.target.value }))}
              placeholder="MBBS, MD (General Medicine)"
              className={inputClass}
            />
          </label>

          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Experience (Years)
            </span>
            <input
              type="number"
              min={0}
              max={80}
              required
              value={form.experienceYears}
              onChange={(e) => setForm((f) => ({ ...f, experienceYears: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Consultation Fee (Rs.)
            </span>
            <input
              type="number"
              min={0}
              required
              value={form.fee}
              onChange={(e) => setForm((f) => ({ ...f, fee: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Clinic / Hospital Name
            </span>
            <input
              type="text"
              required
              value={form.clinicName}
              onChange={(e) => setForm((f) => ({ ...f, clinicName: e.target.value }))}
              placeholder="Aster Heart Clinic"
              className={inputClass}
            />
          </label>

          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              City
            </span>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              placeholder="Bengaluru"
              className={inputClass}
            />
          </label>
        </div>

        <label className="block text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
            Languages Spoken (comma separated)
          </span>
          <input
            type="text"
            value={form.languagesText}
            onChange={(e) => setForm((f) => ({ ...f, languagesText: e.target.value }))}
            placeholder="English, Hindi, Kannada"
            className={inputClass}
          />
        </label>

        <label className="block text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
            Short Bio
          </span>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            placeholder="Describe your clinical focus and patient approach"
            className={inputClass}
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Doctor Profile'}
        </button>
      </form>
    </div>
  );
}
