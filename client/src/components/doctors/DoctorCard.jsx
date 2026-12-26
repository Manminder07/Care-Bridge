// Developer A - Doctor card matching Stitch Option 2 (Dark/Light responsive)
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES } from '../../utils/constants.js';

export default function DoctorCard({ doctor }) {
  const { user } = useAuth();
  const name = doctor.user?.name || doctor.name || 'Doctor';
  const avatarUrl = doctor.user?.avatar?.url || '';
  const specialization = doctor.specialization?.name || doctor.specializationName || 'Specialist';
  const isVerified = doctor.verificationStatus === 'Approved' || doctor.verificationStatus === undefined;
  const rating = Number(doctor.ratingAverage || 0).toFixed(1);
  const reviewCount = doctor.ratingCount || 0;
  const canDirectBook = !user || user.role === ROLES.PATIENT;

  return (
    <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/50 hover:shadow-[0_0_24px_rgba(16,185,129,0.08)] transition-all duration-200">
      <div className="flex items-start gap-4">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-lg font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
            {name
              .replace(/^Dr\.?\s+/i, '')
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase() || 'DR'}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
              {name}
            </h2>
            {isVerified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
                <span
                  className="material-symbols-outlined text-[14px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                Verified
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-cyan-700 dark:text-cyan-400 mt-0.5">
            {specialization}
            {doctor.qualification ? ` · ${doctor.qualification}` : ''}
          </p>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            {doctor.clinicName || 'Clinic'}
            {doctor.city ? ` • ${doctor.city}` : ''}
          </p>

          <div className="flex items-center gap-4 mt-2.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px] text-slate-400">
                work_history
              </span>
              {doctor.experienceYears ?? 0} yrs exp
            </span>
            <span className="inline-flex items-center gap-1 text-slate-800 dark:text-slate-200 font-medium">
              <span className="text-amber-500">★</span> {rating}{' '}
              <span className="text-slate-400 font-normal">({reviewCount})</span>
            </span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="block text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Consultation Fee
          </span>
          <span className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            Rs. {doctor.fee ?? 0}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/doctors/${doctor._id}`}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            View Profile
          </Link>
          {canDirectBook && (
            <Link
              to={user ? `/patient/book/${doctor._id}` : `/doctors/${doctor._id}`}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-semibold transition-all shadow-sm hover:shadow-[0_0_16px_rgba(16,185,129,0.25)]"
            >
              Book Slot
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
