// Developer A - Profile, Avatar upload/delete, Patient medical profile fields, and Change Password
import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import { endpoints } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { apiMessage } from '../hooks/useApi.js';
import { ROLES } from '../utils/constants.js';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';

const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['', 'Male', 'Female', 'Other'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    allergies: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [confirmRemoveAvatar, setConfirmRemoveAvatar] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({
      name: user.name || '',
      phone: user.phone || '',
      dateOfBirth: user.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : '',
      gender: user.gender || '',
      bloodGroup: user.bloodGroup || '',
      allergies: user.allergies || '',
      emergencyContactName: user.emergencyContact?.name || '',
      emergencyContactPhone: user.emergencyContact?.phone || '',
    });
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = {
        name: profile.name.trim(),
        phone: profile.phone.trim(),
      };
      if (user?.role === ROLES.PATIENT) {
        payload.dateOfBirth = profile.dateOfBirth || undefined;
        payload.gender = profile.gender;
        payload.bloodGroup = profile.bloodGroup;
        payload.allergies = profile.allergies.trim();
        payload.emergencyContact = {
          name: profile.emergencyContactName.trim(),
          phone: profile.emergencyContactPhone.trim(),
        };
      }
      const { data } = await api.put(endpoints.users.profile, payload);
      const nextUser = data?.data?.user || data?.data || data?.user;
      if (nextUser) updateUser(nextUser);
      showToast('Profile updated', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('photo', file);
    setSavingAvatar(true);
    try {
      const { data } = await api.put(endpoints.users.avatar, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const nextUser = data?.data?.user || data?.data || data?.user;
      if (nextUser) updateUser(nextUser);
      showToast('Profile photo updated', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setSavingAvatar(false);
      e.target.value = '';
    }
  };

  const handleAvatarDelete = async () => {
    setSavingAvatar(true);
    try {
      const { data } = await api.delete(endpoints.users.avatar);
      const nextUser = data?.data?.user || data?.data || { ...user, avatar: { url: '', publicId: '' } };
      updateUser(nextUser);
      showToast('Profile photo removed', 'success');
      setConfirmRemoveAvatar(false);
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put(endpoints.auth.changePassword, {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated', 'success');
    } catch (err) {
      showToast(apiMessage(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#090d16] px-3 py-2 text-sm text-slate-900 dark:text-slate-100';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Account &amp; Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your photo, contact details, and password.
        </p>
      </div>

      {/* Avatar Section */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user?.avatar?.url ? (
            <img
              src={user.avatar.url}
              alt={user.name}
              className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xl font-bold text-emerald-700 dark:text-emerald-400">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">{user?.name}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
            <p className="text-[11px] text-slate-400 mt-1">JPG, PNG, or WEBP up to 5 MB</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-semibold transition-colors">
            {savingAvatar ? 'Uploading...' : 'Upload Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={savingAvatar}
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </label>
          {user?.avatar?.url && (
            <button
              type="button"
              disabled={savingAvatar}
              onClick={() => setConfirmRemoveAvatar(true)}
              className="px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-500/40 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            >
              Remove
            </button>
          )}
        </div>
      </section>

      {/* Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Personal Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</span>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Phone</span>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91 9876543210"
              className={inputClass}
            />
          </label>
        </div>

        {user?.role === ROLES.PATIENT && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block text-sm">
                <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Date of Birth
                </span>
                <input
                  type="date"
                  value={profile.dateOfBirth}
                  onChange={(e) => setProfile((p) => ({ ...p, dateOfBirth: e.target.value }))}
                  className={inputClass}
                />
              </label>

              <label className="block text-sm">
                <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Gender</span>
                <select
                  value={profile.gender}
                  onChange={(e) => setProfile((p) => ({ ...p, gender: e.target.value }))}
                  className={inputClass}
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g || 'Select gender'}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Blood Group
                </span>
                <select
                  value={profile.bloodGroup}
                  onChange={(e) => setProfile((p) => ({ ...p, bloodGroup: e.target.value }))}
                  className={inputClass}
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg || 'Select blood group'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Allergies</span>
              <textarea
                rows={2}
                value={profile.allergies}
                onChange={(e) => setProfile((p) => ({ ...p, allergies: e.target.value }))}
                placeholder="List known drug or food allergies (optional)"
                className={inputClass}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-sm">
                <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Emergency Contact Name
                </span>
                <input
                  type="text"
                  value={profile.emergencyContactName}
                  onChange={(e) => setProfile((p) => ({ ...p, emergencyContactName: e.target.value }))}
                  className={inputClass}
                />
              </label>

              <label className="block text-sm">
                <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Emergency Contact Phone
                </span>
                <input
                  type="text"
                  value={profile.emergencyContactPhone}
                  onChange={(e) => setProfile((p) => ({ ...p, emergencyContactPhone: e.target.value }))}
                  className={inputClass}
                />
              </label>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={savingProfile}
          className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-sm disabled:opacity-50"
        >
          {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Change Password
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Current Password
            </span>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              New Password
            </span>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Confirm New Password
            </span>
            <input
              type="password"
              required
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
              className={inputClass}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={savingPassword}
          className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#1c212d] hover:border-emerald-500/50 text-sm font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-50"
        >
          {savingPassword ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      <ConfirmDialog
        open={confirmRemoveAvatar}
        title="Remove profile photo?"
        message="This will delete your current avatar from Cloudinary."
        confirmLabel="Remove Photo"
        busy={savingAvatar}
        onConfirm={handleAvatarDelete}
        onCancel={() => setConfirmRemoveAvatar(false)}
      />
    </div>
  );
}
