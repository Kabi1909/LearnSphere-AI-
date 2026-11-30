import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { useState } from 'react';
import * as authApi from '../../api/auth.api';
import { extractErrorMessage } from '../../api/axios';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Input, Textarea } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getInitials } from '../../utils/formatters';

const ROLE_BANNER_STYLES = {
  admin: {
    gradient: 'from-slate-900 via-purple-950 to-indigo-950',
    badgeColor: 'purple',
    label: 'Administrator',
  },
  instructor: {
    gradient: 'from-sky-600 via-brand-600 to-indigo-700',
    badgeColor: 'sky',
    label: 'Instructor',
  },
  student: {
    gradient: 'from-brand-600 via-indigo-600 to-sky-500',
    badgeColor: 'brand',
    label: 'Student',
  },
};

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
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const roleStyle = ROLE_BANNER_STYLES[user?.role] || ROLE_BANNER_STYLES.student;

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
    <div className="max-w-5xl space-y-6">
      {/* Modern SaaS Profile Cover Banner */}
      <Card padding={false} className="overflow-hidden">
        <div
          className={`relative h-32 sm:h-36 bg-gradient-to-r ${roleStyle.gradient}`}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.55) 1px, transparent 0)',
              backgroundSize: '20px 20px',
            }}
          />
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
          <div className="absolute left-1/3 -bottom-16 h-40 w-40 rounded-full bg-sky-300/15 blur-2xl" />
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              {/* Overlapping Circular Avatar with Quick Upload Overlay */}
              <div className="relative w-fit">
                {preview ? (
                  <img
                    src={preview}
                    alt={name || user?.name}
                    className="h-24 w-24 sm:h-28 sm:w-28 rounded-full object-cover ring-4 ring-white shadow-md bg-white"
                  />
                ) : (
                  <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-2xl sm:text-3xl font-bold text-white ring-4 ring-white shadow-md">
                    {getInitials(name || user?.name)}
                  </div>
                )}
                <label
                  className="absolute bottom-1 right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-900/85 text-white ring-2 ring-white shadow-sm hover:bg-brand-600 transition-colors"
                  title="Change avatar image"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </label>
              </div>

              <div className="pb-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {name || user?.name}
                  </h1>
                  <Badge color={roleStyle.badgeColor} dot>
                    {roleStyle.label}
                  </Badge>
                  <Badge color="emerald">
                    <CheckCircle2 className="w-3 h-3" />
                    Active
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {user?.email}
                </p>
              </div>
            </div>

            <label className="inline-flex items-center justify-center gap-1.5 cursor-pointer rounded-lg border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-colors w-fit">
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              {avatarFile ? 'Change Selected Photo' : 'Upload New Photo'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </label>
          </div>
        </div>
      </Card>

      {/* Clean 2-Column Layout: Profile Details (Left) & Security/Password (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Profile Details */}
        <Card className="lg:col-span-7">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <div className="rounded-xl bg-brand-50 p-2 text-brand-600 ring-1 ring-inset ring-brand-200/70">
              <UserIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Profile Details
              </h2>
              <p className="text-xs text-slate-500">
                Update how your name, bio, and avatar appear across LearnSphere AI.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <Input
              label="Full Name"
              icon={UserIcon}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2 text-sm text-slate-500">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{user?.email}</span>
              </div>
            </div>

            <Textarea
              label="Bio"
              rows={4}
              placeholder="Share a brief introduction about your role, learning goals, or expertise..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <span className="text-xs text-slate-400">
                {avatarFile ? `Ready to upload: ${avatarFile.name}` : 'Changes save immediately'}
              </span>
              <Button type="submit" loading={savingProfile}>
                Save Profile
              </Button>
            </div>
          </form>
        </Card>

        {/* Right: Security & Password */}
        <Card className="lg:col-span-5">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Security &amp; Password
              </h2>
              <p className="text-xs text-slate-500">
                Keep your workspace account protected with a strong password.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Current Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showCurrentPass ? 'text' : 'password'}
                  required
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, currentPassword: e.target.value })
                  }
                  placeholder="Enter current password"
                  className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                  aria-label={showCurrentPass ? 'Hide password' : 'Show password'}
                >
                  {showCurrentPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                New Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showNewPass ? 'text' : 'password'}
                  required
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, newPassword: e.target.value })
                  }
                  placeholder="Min 8 chars, include letters & numbers"
                  className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                  aria-label={showNewPass ? 'Hide password' : 'Show password'}
                >
                  {showNewPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 text-[11px] text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">Password recommendations:</p>
              <p>• At least 8 characters combining letters and numbers</p>
              <p>• Avoid reusing passwords from other platforms</p>
            </div>

            <div className="pt-1">
              <Button
                type="submit"
                variant="secondary"
                className="w-full"
                loading={savingPass}
              >
                <KeyRound className="w-4 h-4" />
                Update Password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
