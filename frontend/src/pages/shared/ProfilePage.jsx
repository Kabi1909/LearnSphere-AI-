import { KeyRound, Upload } from 'lucide-react';
import { useState } from 'react';
import * as authApi from '../../api/auth.api';
import { extractErrorMessage } from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Input, Textarea } from '../../components/common/Input';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getInitials } from '../../utils/formatters';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatar?.url || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('bio', bio);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }
      const res = await authApi.updateMe(formData);
      setUser(res.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await authApi.changePassword(passwords);
      toast.success('Password updated successfully');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not change password'));
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Account Settings"
        subtitle="Manage your public profile details, avatar image, and password."
        badge={
          <Badge color="brand" dot>
            {user?.role}
          </Badge>
        }
      />

      <Card>
        <form onSubmit={handleProfileSave} className="space-y-5">
          <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-slate-100">
            {preview ? (
              <img
                src={preview}
                alt={name}
                className="h-16 w-16 rounded-full object-cover ring-2 ring-white shadow-sm"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700 ring-2 ring-white shadow-sm">
                {getInitials(user?.name)}
              </div>
            )}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-slate-900">{user?.email}</p>
                <Badge color="brand">{user?.role}</Badge>
              </div>
              <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-colors">
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                Upload Avatar
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </label>
            </div>
          </div>

          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Textarea
            label="Bio"
            rows={3}
            placeholder="Share a brief introduction..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />

          <div className="pt-1">
            <Button type="submit" loading={savingProfile}>
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      <div className="pt-2 border-t border-slate-200/70">
        <Card>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Change Password</h2>
              <p className="text-xs text-slate-500">
                Use at least 8 characters combining letters and numbers.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
            />
            <Input
              label="New Password"
              type="password"
              required
              placeholder="Min 8 chars, include letters & numbers"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, newPassword: e.target.value })
              }
            />
            <div className="pt-1">
              <Button type="submit" variant="secondary" loading={savingPass}>
                Update Password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
