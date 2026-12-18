import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { profileService } from '../services/profileService';
import { formatDateShort } from '../utils/dates';
import { LoadingSkeleton } from '../components/ui/EditorialPrimitives';

export default function ProfilePage() {
  const { updateUserState, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm();

  const {
    register: regPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    watch,
    formState: { errors: passwordErrors },
  } = useForm();

  const newPasswordValue = watch('newPassword');

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await profileService.getProfile();
      setProfileData(data);
      resetProfile({
        name: data.user.name || '',
        email: data.user.email || '',
        roleTitle: data.user.roleTitle || '',
        bio: data.user.bio || '',
      });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [resetProfile, showToast]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const onSaveProfile = async (values) => {
    setSavingProfile(true);
    try {
      const updatedUser = await profileService.updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
        roleTitle: values.roleTitle.trim(),
        bio: values.bio.trim(),
      });
      updateUserState(updatedUser);
      setProfileData((prev) => ({ ...prev, user: updatedUser }));
      showToast('Profile updated successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (values) => {
    setSavingPassword(true);
    try {
      await profileService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      resetPassword();
      showToast('Password updated successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out of JOLT.', 'info');
    navigate('/login');
  };

  const initials = (profileData?.user?.name || 'J')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="rounded-[28px] lavender-glass p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#F5A4D4]">
              Account Settings
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Profile &amp; Preferences
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#F5A4D4]/25 border border-[#F5A4D4]/50 text-[#FFE0E9] hover:bg-[#F5A4D4] hover:text-[#291052] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </section>

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 rounded-[28px] lavender-glass p-6 space-y-6">
              <div className="flex items-center gap-4 border-b border-white/15 pb-5">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#9748F5] to-[#F5A4D4] border border-white/40 flex items-center justify-center font-display text-2xl font-bold text-white shadow-glow">
                  {initials}
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {profileData?.user?.name}
                  </h2>
                  <p className="text-xs text-[#F5A4D4]">
                    {profileData?.user?.roleTitle || 'JOLT Member'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-[#D9B8FF]">Email</span>
                  <span className="text-white font-medium">{profileData?.user?.email}</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-[#D9B8FF]">Member Since</span>
                  <span className="text-white font-medium">
                    {formatDateShort(profileData?.accountSummary?.memberSince)}
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-[#D9B8FF]">Total Tasks</span>
                  <span className="font-bold text-[#F5A4D4]">
                    {profileData?.accountSummary?.totalTasks ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#D9B8FF]">Completed</span>
                  <span className="font-bold text-[#FFB7A3]">
                    {profileData?.accountSummary?.completedTasks ?? 0}
                  </span>
                </div>
              </div>

              {profileData?.user?.bio && (
                <p className="text-xs text-[#FFE0E9]/85 leading-relaxed border-t border-white/15 pt-4">
                  {profileData.user.bio}
                </p>
              )}
            </aside>

            <div className="lg:col-span-8 space-y-6">
              <form
                onSubmit={handleProfileSubmit(onSaveProfile)}
                className="rounded-[28px] lavender-glass p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center gap-2 border-b border-white/15 pb-3">
                  <UserCheck className="w-5 h-5 text-[#F5A4D4]" />
                  <h2 className="font-display text-2xl font-bold text-white">Account Details</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profile-name" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                      {...regProfile('name', {
                        required: 'Name is required',
                        minLength: { value: 2, message: 'At least 2 characters' },
                      })}
                    />
                    {profileErrors.name && (
                      <p className="mt-1 text-xs text-[#FFB7A3]">{profileErrors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-email" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                      {...regProfile('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: 'Invalid email address',
                        },
                      })}
                    />
                    {profileErrors.email && (
                      <p className="mt-1 text-xs text-[#FFB7A3]">{profileErrors.email.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-role" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                    Role / Title
                  </label>
                  <input
                    id="profile-role"
                    type="text"
                    className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                    {...regProfile('roleTitle', {
                      maxLength: { value: 80, message: 'Max 80 characters' },
                    })}
                  />
                </div>

                <div>
                  <label htmlFor="profile-bio" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">Bio</label>
                  <textarea
                    id="profile-bio"
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                    {...regProfile('bio', {
                      maxLength: { value: 280, message: 'Max 280 characters' },
                    })}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9748F5] to-[#F5A4D4] text-white shadow-glow border border-white/30 disabled:opacity-60"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>

              <form
                onSubmit={handlePasswordSubmit(onChangePassword)}
                className="rounded-[28px] lavender-glass p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center gap-2 border-b border-white/15 pb-3">
                  <ShieldCheck className="w-5 h-5 text-[#FFB7A3]" />
                  <h2 className="font-display text-2xl font-bold text-white">Change Password</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="profile-current-password" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                      Current Password
                    </label>
                    <input
                      id="profile-current-password"
                      type="password"
                      className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                      {...regPassword('currentPassword', {
                        required: 'Current password is required',
                      })}
                    />
                    {passwordErrors.currentPassword && (
                      <p className="mt-1 text-xs text-[#FFB7A3]">
                        {passwordErrors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-new-password" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                      New Password
                    </label>
                    <input
                      id="profile-new-password"
                      type="password"
                      className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                      {...regPassword('newPassword', {
                        required: 'New password is required',
                        minLength: { value: 8, message: 'Min 8 characters' },
                      })}
                    />
                    {passwordErrors.newPassword && (
                      <p className="mt-1 text-xs text-[#FFB7A3]">
                        {passwordErrors.newPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="profile-confirm-password" className="block text-xs font-semibold text-[#FFE0E9] mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="profile-confirm-password"
                      type="password"
                      className="w-full px-4 py-3 rounded-xl bg-[#291052]/45 border border-white/25 text-sm text-white focus:outline-none focus:border-[#F5A4D4]"
                      {...regPassword('confirmPassword', {
                        required: 'Confirm password',
                        validate: (val) => val === newPasswordValue || 'Passwords do not match',
                      })}
                    />
                    {passwordErrors.confirmPassword && (
                      <p className="mt-1 text-xs text-[#FFB7A3]">
                        {passwordErrors.confirmPassword.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-white/15 border border-white/25 text-white hover:bg-white/25 disabled:opacity-60"
                  >
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
