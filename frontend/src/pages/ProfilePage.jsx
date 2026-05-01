import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', email: user?.email || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault(); setLoading(true);
    try { const { data } = await authAPI.updateProfile(form); updateUser(data); toast.success('Profile updated successfully'); } catch (err) { toast.error('Update failed'); }
    setLoading(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) return toast.error('Passwords do not match');
    setPassLoading(true);
    try { await authAPI.changePassword({ old_password: passwords.old_password, new_password: passwords.new_password }); toast.success('Password changed successfully'); setPasswords({ old_password: '', new_password: '', confirm_password: '' }); } catch (err) { toast.error(err.response?.data?.old_password?.[0] || 'Password change failed'); }
    setPassLoading(false);
  };

  const initials = `${form.first_name?.[0] || ''}${form.last_name?.[0] || ''}` || user?.username?.[0] || '?';
  const roleName = user?.role?.replace('_', ' ') || 'User';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Profile Settings</h2>
        <p className="text-slate-400 mt-1">Manage your account information</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-8 rounded-3xl text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-4xl font-bold text-white mb-6 border-4 border-dark-900 shadow-[0_0_20px_rgba(99,102,241,0.4)] relative z-10">{initials.toUpperCase()}</div>
            <h3 className="text-xl font-bold text-white relative z-10">{user?.first_name} {user?.last_name}</h3>
            <p className="text-sm text-slate-400 mb-4 relative z-10">@{user?.username}</p>
            <span className="inline-flex px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-full border bg-primary/10 text-primary border-primary/20 relative z-10">{roleName}</span>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-3 text-slate-300 pb-4 border-b border-white/5">
              <span className="material-symbols-outlined text-slate-500">mail</span>
              <div className="text-sm"><p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Email</p><p className="font-medium text-slate-200">{user?.email}</p></div>
            </div>
            <div className="flex items-center gap-3 text-slate-300 pb-4 border-b border-white/5">
              <span className="material-symbols-outlined text-slate-500">calendar_today</span>
              <div className="text-sm"><p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Joined</p><p className="font-medium text-slate-200">{user?.date_joined?.slice(0, 10)}</p></div>
            </div>
            {user?.department && (
              <div className="flex items-center gap-3 text-slate-300">
                <span className="material-symbols-outlined text-slate-500">corporate_fare</span>
                <div className="text-sm"><p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Department</p><p className="font-medium text-slate-200">{user.department.name}</p></div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <section className="glass-panel p-6 md:p-8 rounded-3xl">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">manage_accounts</span> Personal Info</h3>
            <form onSubmit={handleProfileUpdate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-400">First Name</label><input required className="glass-input w-full" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></div>
                <div className="space-y-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-400">Last Name</label><input required className="glass-input w-full" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></div>
                <div className="space-y-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</label><input required type="email" className="glass-input w-full" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="space-y-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone</label><input className="glass-input w-full" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div className="flex justify-end pt-2"><button type="submit" disabled={loading} className="btn-primary py-3 px-8 shadow-glow-primary">{loading ? 'Saving...' : 'Save Changes'}</button></div>
            </form>
          </section>

          <section className="glass-panel p-6 md:p-8 rounded-3xl">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-accent">lock</span> Security</h3>
            <form onSubmit={handlePasswordChange} className="space-y-6">
              <div className="space-y-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Password</label><input required type="password" className="glass-input w-full" value={passwords.old_password} onChange={(e) => setPasswords({ ...passwords, old_password: e.target.value })} /></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-400">New Password</label><input required type="password" className="glass-input w-full" value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })} /></div>
                <div className="space-y-2"><label className="text-xs font-bold uppercase tracking-wider text-slate-400">Confirm Password</label><input required type="password" className="glass-input w-full" value={passwords.confirm_password} onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })} /></div>
              </div>
              <div className="flex justify-end pt-2"><button type="submit" disabled={passLoading} className="btn-accent py-3 px-8 shadow-glow-accent">{passLoading ? 'Updating...' : 'Update Password'}</button></div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
