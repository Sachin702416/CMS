import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const DUMMY_USERS = [
  { id: 1, first_name: 'Animesh', last_name: 'Kapoor', username: 'animesh_k', email: 'animesh@example.com', role: 'citizen', is_active: true, date_joined: '2026-03-01' },
  { id: 2, first_name: 'Rajesh', last_name: 'Verma', username: 'rajesh_v', email: 'rajesh@example.com', role: 'field_officer', department: { name: 'Public Works' }, is_active: true, date_joined: '2026-03-02' },
  { id: 3, first_name: 'Sunita', last_name: 'Sharma', username: 'sunita_s', email: 'sunita@example.com', role: 'dept_head', department: { name: 'Water Department' }, is_active: true, date_joined: '2026-03-05' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(DUMMY_USERS);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    const load = async () => { try { const params = {}; if (search) params.search = search; if (role) params.role = role; const { data } = await authAPI.getUsers(params); if (data?.results?.length) setUsers(data.results); } catch {} };
    load();
  }, [search, role]);

  return (
    <div className="flex-1 flex flex-col h-full space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Users Management</h2>
          <p className="text-slate-400">View and manage system users</p>
        </div>
      </header>

      <div className="glass-panel p-4 rounded-2xl flex flex-wrap gap-4 items-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex-1 min-w-[240px] relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">search</span>
          <input className="w-full bg-dark-900/50 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="Search users by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 p-1 bg-dark-800 rounded-xl border border-white/5">
          {[{ id: '', label: 'All' }, { id: 'citizen', label: 'Citizens' }, { id: 'field_officer', label: 'Officers' }, { id: 'dept_head', label: 'Dept Heads' }].map((r) => (
            <button key={r.id} onClick={() => setRole(r.id)} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${role === r.id ? 'bg-primary text-white shadow-glow-primary' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>{r.label}</button>
          ))}
        </div>
      </div>

      <div className="flex-1 glass-panel rounded-2xl overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="overflow-x-auto h-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/10 text-slate-400 text-xs uppercase tracking-widest font-bold">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {users.map((u) => {
                const isStaff = ['field_officer', 'dept_head', 'admin'].includes(u.role);
                const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}` || u.username?.[0] || '?';
                return (
                  <tr key={u.id} className="glass-table-row">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white border ${isStaff ? 'bg-gradient-to-br from-primary to-indigo-600 border-primary/30 shadow-glow-primary' : 'bg-dark-700 border-white/10'}`}>{initials.toUpperCase()}</div>
                        <div>
                          <p className="font-semibold text-slate-200">{u.first_name} {u.last_name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><span className={`inline-flex px-2 py-1 text-[10px] uppercase font-bold rounded border ${isStaff ? 'bg-primary/10 text-primary border-primary/20' : 'bg-white/5 text-slate-300 border-white/10'}`}>{u.role.replace('_', ' ')}</span></td>
                    <td className="px-6 py-4 text-slate-400">{u.department?.name || '—'}</td>
                    <td className="px-6 py-4"><span className={`flex items-center gap-1.5 text-xs font-semibold ${u.is_active ? 'text-green-400' : 'text-slate-500'}`}><span className={`w-2 h-2 rounded-full ${u.is_active ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'bg-slate-500'}`} />{u.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">{u.date_joined?.slice(0, 10)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
