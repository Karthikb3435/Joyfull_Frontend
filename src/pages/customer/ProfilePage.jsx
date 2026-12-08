import { useState } from 'react';
import { toast } from 'sonner';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SeoHead from '../../components/common/SeoHead';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: {
      line1: user?.address?.line1 || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      country: user?.address?.country || 'India',
      postalCode: user?.address?.postalCode || '',
    },
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch('/users/profile', profile);
      await refreshUser();
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await api.patch('/users/change-password', passwords);
      toast.success('Password changed successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead title="My Profile" canonicalPath="/dashboard/profile" />
      <div>
        <p className="eyebrow">Account Settings</p>
        <h1 className="text-2xl font-semibold">Profile &amp; Security</h1>
      </div>

      <form onSubmit={handleProfileSave} className="card-gold space-y-4 p-6">
        <h2 className="text-lg font-medium">Personal Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Full Name</label>
            <input
              required
              className="input-gold"
              value={profile.fullName}
              onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Mobile Number</label>
            <input
              required
              className="input-gold"
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Address</label>
            <input
              className="input-gold"
              value={profile.address.line1}
              onChange={(e) => setProfile((p) => ({ ...p, address: { ...p.address, line1: e.target.value } }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">City</label>
            <input
              className="input-gold"
              value={profile.address.city}
              onChange={(e) => setProfile((p) => ({ ...p, address: { ...p.address, city: e.target.value } }))}
            />
          </div>
        </div>
        <button type="submit" disabled={savingProfile} className="btn-gold">
          {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <form onSubmit={handlePasswordChange} className="card-gold space-y-4 p-6">
        <h2 className="text-lg font-medium">Change Password</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="password"
            required
            className="input-gold"
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
          />
          <input
            type="password"
            required
            className="input-gold"
            placeholder="New Password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
          />
          <input
            type="password"
            required
            className="input-gold"
            placeholder="Confirm New Password"
            value={passwords.confirmNewPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, confirmNewPassword: e.target.value }))}
          />
        </div>
        <button type="submit" disabled={savingPass} className="btn-outline-gold">
          {savingPass ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
