// Developer B - read-only summary. Editable profile belongs to Developer A.
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function PatientProfile() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Patient profile</h1>
        <p className="mt-1 text-sm text-slate-500">Your care details and emergency contact.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
        <p><span className="font-medium text-slate-700">Name:</span> {user?.name || '-'}</p>
        <p className="mt-2"><span className="font-medium text-slate-700">Email:</span> {user?.email || '-'}</p>
        <p className="mt-2"><span className="font-medium text-slate-700">Phone:</span> {user?.phone || '-'}</p>
        <p className="mt-2"><span className="font-medium text-slate-700">Blood group:</span> {user?.bloodGroup || '-'}</p>
        <p className="mt-2"><span className="font-medium text-slate-700">Allergies:</span> {user?.allergies || '-'}</p>
        <p className="mt-2">
          <span className="font-medium text-slate-700">Emergency contact:</span>{' '}
          {user?.emergencyContact?.name
            ? `${user.emergencyContact.name} (${user.emergencyContact.phone || '-'})`
            : '-'}
        </p>
      </section>

      <Link
        to="/profile"
        className="inline-block rounded-lg bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-100"
      >
        Edit profile
      </Link>
    </div>
  );
}
