import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_BADGE = { pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', in_progress: 'bg-blue-500/10 text-blue-400 border-blue-500/20', resolved: 'bg-green-500/10 text-green-400 border-green-500/20', escalated: 'bg-red-500/10 text-red-400 border-red-500/20' };
const PRIORITY_DOT = { low: 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]', medium: 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]', high: 'bg-accent shadow-glow-accent', urgent: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' };

const DUMMY_COMPLAINTS = [
  { id: 'demo-1', complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court', category_name: 'Roads & Potholes', status: 'in_progress', priority: 'high', upvote_count: 24, has_upvoted: false, created_at: '2026-03-13', _demo: true },
  { id: 'demo-2', complaint_id: 'CFC-2026-002', title: 'Street light not working — Sapna Sangeeta', category_name: 'Street Lighting', status: 'pending', priority: 'medium', upvote_count: 8, has_upvoted: false, created_at: '2026-03-12', _demo: true },
];

export default function ComplaintsPage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState(DUMMY_COMPLAINTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, ordering: '-created_at' };
      if (search) params.search = search; if (status) params.status = status; if (priority) params.priority = priority;
      const { data } = await complaintsAPI.list(params);
      const list = data.results || data;
      if (Array.isArray(list)) setComplaints([...list, ...DUMMY_COMPLAINTS]);
      setTotalPages(data.count ? Math.ceil(data.count / 20) : 1);
    } catch { /* dummy */ }
    setLoading(false);
  }, [page, search, status, priority]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleUpvote = async (e, id) => {
    e.stopPropagation();
    try {
      const { data } = await complaintsAPI.upvote(id);
      setComplaints((prev) => prev.map((c) => c.id === id ? { ...c, upvote_count: data.upvote_count ?? data.count, has_upvoted: data.has_upvoted ?? data.upvoted } : c));
    } catch { toast.error('Upvote failed'); }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 animate-slide-up">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Complaints</h2>
          <p className="text-slate-400">View and track civic issues</p>
        </div>
        <button onClick={() => navigate('/complaints/new')} className="btn-accent flex items-center gap-2 shadow-glow-accent">
          <span className="material-symbols-outlined text-[20px]">add</span><span>New Complaint</span>
        </button>
      </header>

      <div className="glass-panel p-4 rounded-2xl mb-6 flex flex-wrap gap-4 items-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex-1 min-w-[240px] relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">search</span>
          <input className="w-full bg-dark-900/50 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="Search complaints..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="flex gap-2">
          <select className="bg-dark-900/50 border border-white/10 text-slate-300 rounded-xl py-2 pl-3 pr-8 focus:outline-none focus:border-primary" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Status: All</option><option value="pending">Pending</option><option value="in_progress">In Progress</option><option value="resolved">Resolved</option><option value="escalated">Escalated</option>
          </select>
          <select className="bg-dark-900/50 border border-white/10 text-slate-300 rounded-xl py-2 pl-3 pr-8 focus:outline-none focus:border-primary" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }}>
            <option value="">Priority: All</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option><option value="urgent">Urgent</option>
          </select>
          <button onClick={fetch} className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors border border-transparent"><span className="material-symbols-outlined">refresh</span></button>
        </div>
      </div>

      <div className="flex-1 glass-panel rounded-2xl overflow-hidden flex flex-col animate-slide-up" style={{ animationDelay: '0.2s' }}>
        {loading ? (
          <div className="flex-1 flex items-center justify-center py-16"><div className="spinner" /></div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead><tr className="bg-white/[0.02] border-b border-white/10 text-slate-400 text-xs uppercase tracking-widest"><th className="px-6 py-4 font-semibold">ID</th><th className="px-6 py-4 font-semibold">Complaint Details</th><th className="px-6 py-4 font-semibold">Status</th><th className="px-6 py-4 font-semibold">Priority</th><th className="px-6 py-4 font-semibold">Upvotes</th><th className="px-6 py-4 font-semibold">Date</th></tr></thead>
              <tbody className="text-sm">
                {complaints.map((c) => (
                  <tr key={c.id} className={`glass-table-row ${c._demo ? 'opacity-60' : 'cursor-pointer'}`} onClick={() => !c._demo && navigate(`/complaints/${c.id}`)}>
                    <td className="px-6 py-4"><span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20">{c.complaint_id}</span></td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-200">{c.title}</span>
                        <span className="text-xs text-slate-500 mt-1">{c.category_name || c.category?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4"><span className={`inline-flex px-3 py-1 text-[10px] uppercase tracking-wider font-bold rounded-full border ${STATUS_BADGE[c.status] || ''}`}>{c.status?.replace('_', ' ')}</span></td>
                    <td className="px-6 py-4"><div className="flex items-center gap-2"><span className={`w-2.5 h-2.5 rounded-full ${PRIORITY_DOT[c.priority] || 'bg-slate-500'}`} /><span className="text-sm capitalize text-slate-300">{c.priority}</span></div></td>
                    <td className="px-6 py-4"><button onClick={(e) => !c._demo && handleUpvote(e, c.id)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all border ${c.has_upvoted ? 'bg-accent/20 text-accent border-accent/30 shadow-glow-accent' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}`}><span>▲</span> {c.upvote_count || 0}</button></td>
                    <td className="px-6 py-4"><span className="font-mono text-xs text-slate-400">{c.created_at?.slice(0, 10)}</span></td>
                  </tr>
                ))}
                {complaints.length === 0 && <tr><td colSpan={6} className="px-6 py-16 text-center text-slate-500">No complaints found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between shrink-0">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-glass text-sm flex items-center gap-1 disabled:opacity-50"><span className="material-symbols-outlined text-[18px]">chevron_left</span> Prev</button>
            <span className="text-sm text-slate-400 font-medium tracking-wide">Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="btn-glass text-sm flex items-center gap-1 disabled:opacity-50">Next <span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
          </div>
        )}
      </div>
    </div>
  );
}
