// Developer A - Doctor Public Profile with SlotPicker and Dev B's ReviewList
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios.js';
import { endpoints } from '../../api/endpoints.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAsync } from '../../hooks/useApi.js';
import { addDaysISO, todayISO } from '../../utils/query.js';
import { ROLES } from '../../utils/constants.js';
import SlotPicker from '../../components/doctors/SlotPicker.jsx';
import ReviewList from '../../components/doctors/ReviewList.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';

export default function DoctorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [date, setDate] = useState(todayISO());
  const [selectedSlot, setSelectedSlot] = useState(null);

  const doctorRequest = useAsync(() => api.get(endpoints.doctors.byId(id)), [id]);
  const slotsRequest = useAsync(() => api.get(endpoints.doctors.slots(id, date)), [id, date]);

  if (doctorRequest.loading) return <LoadingSpinner label="Loading doctor profile..." />;
  if (doctorRequest.error) {
    return <ErrorMessage message={doctorRequest.error} onRetry={doctorRequest.reload} />;
  }

  const doctor = doctorRequest.data?.data?.data || doctorRequest.data?.data || {};
  const name = doctor.user?.name || doctor.name || 'Doctor';
  const avatarUrl = doctor.user?.avatar?.url || '';
  const specialization = doctor.specialization?.name || 'Specialist';
  const slotsPayload = slotsRequest.data?.data?.data || slotsRequest.data?.data || {};
  const slots = slotsPayload.slots || slotsPayload.data || [];

  const handleProceedToBook = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/patient/book/${id}` } } });
      return;
    }
    navigate(`/patient/book/${id}`, { state: { date, selectedSlot } });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
        >
          ← Back to Doctors
        </Link>
      </div>

      {/* Hero Profile Card */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center flex-1">
          <div className="relative shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                {name}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                <span
                  className="material-symbols-outlined text-[13px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                Verified
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-cyan-700 dark:text-cyan-400 font-semibold">{specialization}</span>
              {doctor.qualification && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-slate-600 dark:text-slate-300">{doctor.qualification}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="material-symbols-outlined text-[16px] text-cyan-600 dark:text-cyan-400">
                location_on
              </span>
              <span>
                {doctor.clinicName || 'Clinic'}
                {doctor.city ? ` • ${doctor.city}` : ''}
              </span>
            </div>

            {doctor.bio && (
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl mt-1">
                {doctor.bio}
              </p>
            )}

            {Array.isArray(doctor.languages) && doctor.languages.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-1">
                {doctor.languages.map((lang) => (
                  <span
                    key={lang}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1c212d] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 w-full lg:w-60 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6">
          <div className="bg-slate-50 dark:bg-[#090d16] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Experience</span>
            <span className="text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {doctor.experienceYears ?? 0} yrs exp
            </span>
          </div>
          <div className="bg-slate-50 dark:bg-[#090d16] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Patient Rating</span>
            <span className="text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              <span className="text-amber-500">★</span> {Number(doctor.ratingAverage || 0).toFixed(1)}{' '}
              <span className="text-xs font-normal text-slate-500">({doctor.ratingCount || 0})</span>
            </span>
          </div>
          <div className="bg-slate-50 dark:bg-[#090d16] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Consultation Fee</span>
            <span className="text-base font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              Rs. {doctor.fee ?? 0}
            </span>
          </div>
        </div>
      </section>

      {/* Split 2-Column Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <ReviewList doctorId={id} />
        </div>

        <aside className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 lg:sticky lg:top-20">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Available Time Slots
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Book up to 30 days in advance. Clinic local time.
            </p>
          </div>

          <label className="block text-xs">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Select Date
            </span>
            <input
              type="date"
              value={date}
              min={todayISO()}
              max={addDaysISO(30)}
              onChange={(e) => {
                setDate(e.target.value);
                setSelectedSlot(null);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          {slotsRequest.loading ? (
            <LoadingSpinner label="Checking available slots..." />
          ) : slotsRequest.error ? (
            <ErrorMessage message={slotsRequest.error} onRetry={slotsRequest.reload} />
          ) : (
            <SlotPicker
              slots={slots}
              selectedSlot={selectedSlot}
              onSelectSlot={setSelectedSlot}
            />
          )}

          {(!user || user.role === ROLES.PATIENT) && (
            <button
              type="button"
              onClick={handleProceedToBook}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm transition-all shadow-sm hover:shadow-[0_0_16px_rgba(16,185,129,0.3)]"
            >
              {user ? 'Proceed to Book Slot' : 'Sign In to Book Slot'}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
