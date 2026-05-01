import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const DUMMY_PENDING = [
  { id: 4, first_name: 'Priya', last_name: 'Singh', email: 'priya@example.com', role: 'field_officer', department: { name: 'Water Department' }, date_joined: '2026-03-13' },
  { id: 5, first_name: 'Amit', last_name: 'Patel', email: 'amit@example.com', role: 'dept_head', department: { name: 'Sanitation' }, date_joined: '2026-03-14' },
];

export default function AdminApprovalsPage() {
  const [pending, setPending] = useState(DUMMY_PENDING);
  const [loading, setLoading] = useState(false);
  const [rejectModal, setRejectModal] = useState({ open: false, id: null, reason: '' });

  const load = async () => { setLoading(true); try { const { data } = await authAPI.getPendingApprovals(); if (data?.length) setPending(data); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const handleApprove = async (id) => { try { await authAPI.approveUser(id); toast.success('User approved'); setPending(prev => prev.filter(u => u.id !== id)); } catch { toast.error('Approval failed'); } };
  const handleReject = async () => { if (!rejectModal.reason) return toast.error('Please provide a reason'); try { await authAPI.rejectUser(rejectModal.id, rejectModal.reason); toast.success('User rejected'); setPending(prev => prev.filter(u => u.id !== rejectModal.id)); setRejectModal({ open: false, id: null, reason: '' }); } catch { toast.error('Rejection failed'); } };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Pending Approvals</h2>
        <p className="text-slate-400 mt-1">Review requests for department access</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-12"><div className="spinner" /></div>
      ) : pending.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl text-center border-dashed border-2 border-white/10">
          <div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-6"><span className="material-symbols-outlined text-4xl text-green-400">task_alt</span></div>
          <h3 className="text-xl font-bold text-white mb-2">All caught up!</h3>
          <p className="text-slate-400 max-w-sm mx-auto">There are no pending approval requests at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pending.map((u) => (
            <div key={u.id} className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-primary/10 transition-colors"></div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white font-bold text-lg border border-primary/30 shadow-glow-primary">{u.first_name?.[0]}{u.last_name?.[0]}</div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{u.first_name} {u.last_name}</h3>
                    <p className="text-sm text-slate-400">{u.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded border bg-primary/10 text-primary border-primary/20 mb-1">{u.role.replace('_', ' ')}</span>
                  <p className="text-[10px] text-slate-500 font-mono block">{u.date_joined?.slice(0,10)}</p>
                </div>
              </div>

              <div className="bg-dark-900/50 p-4 rounded-xl border border-white/5 mb-6 relative z-10">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-widest mb-1">Requested Department</p>
                <p className="font-medium text-slate-200">{u.department?.name || '—'}</p>
              </div>

              <div className="flex gap-4 relative z-10">
                <button onClick={() => setRejectModal({ open: true, id: u.id, reason: '' })} className="flex-1 btn-glass text-red-400 hover:text-red-300 hover:bg-red-500/10 border-red-500/20 py-3">Reject Request</button>
                <button onClick={() => handleApprove(u.id)} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2 shadow-glow-primary bg-indigo-600 hover:bg-indigo-500"><span className="material-symbols-outlined text-[20px]">check_circle</span> Approve</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {rejectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-dark-900/80 backdrop-blur-sm animate-fade-in"></div>
          <div className="glass-panel p-6 md:p-8 rounded-3xl w-full max-w-md relative z-10 animate-slide-up shadow-2xl border-white/10 border">
            <h3 className="text-xl font-bold text-white mb-2">Reject Request</h3>
            <p className="text-sm text-slate-400 mb-6">Please provide a reason for rejecting this user's registration request. They will be notified via email.</p>
            <textarea className="glass-input w-full h-32 mb-6 resize-none" placeholder="Reason for rejection..." value={rejectModal.reason} onChange={(e) => setRejectModal(prev => ({ ...prev, reason: e.target.value }))} />
            <div className="flex gap-4">
              <button onClick={() => setRejectModal({ open: false, id: null, reason: '' })} className="flex-1 btn-glass py-3">Cancel</button>
              <button onClick={handleReject} className="flex-1 btn-primary bg-red-500 hover:bg-red-400 py-3 shadow-[0_0_20px_rgba(239,68,68,0.4)]">Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
