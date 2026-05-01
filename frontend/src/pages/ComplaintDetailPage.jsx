import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_BADGE = { pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.2)]', in_progress: 'bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.2)]', resolved: 'bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.2)]', escalated: 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]' };
const TIMELINE_COLORS = { pending: 'bg-slate-500 shadow-[0_0_8px_rgba(100,116,139,0.5)]', in_progress: 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]', resolved: 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]', escalated: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]', rejected: 'bg-zinc-600' };

const DUMMY_COMPLAINT = {
  id: 1, complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court',
  description: 'There is a severe pothole approximately 3 feet wide and 1 foot deep on MG Road near the High Court junction. Multiple vehicles have been damaged and it poses a serious safety hazard, especially during nighttime. The pothole appeared after the recent heavy rains and has been expanding. Immediate repair is needed before it causes an accident.',
  status: 'in_progress', priority: 'high', is_escalated: false,
  category: { id: 1, name: 'Roads & Potholes' }, department: { id: 1, name: 'Public Works' },
  citizen: { id: 1, first_name: 'Animesh', last_name: 'Kapoor', username: 'animesh_k' },
  assigned_to: { id: 2, first_name: 'Rajesh', last_name: 'Verma' },
  address: 'MG Road, Near High Court Junction, Indore', ward: '14', latitude: '22.7196', longitude: '75.8577',
  upvote_count: 24, has_upvoted: false, created_at: '2026-03-10T09:30:00Z', sla_deadline: '2026-03-13T09:30:00Z', is_sla_breached: false,
  history: [
    { new_status: 'pending', note: 'Complaint submitted by citizen', changed_at: '2026-03-10T09:30:00Z' },
    { new_status: 'in_progress', note: 'Assigned to Zonal Officer — repair crew dispatched', changed_at: '2026-03-11T14:15:00Z' },
  ],
};

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(DUMMY_COMPLAINT);
  const [loading, setLoading] = useState(false);
  const [updateStatus, setUpdateStatus] = useState(DUMMY_COMPLAINT.status);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => { const load = async () => { try { const { data } = await complaintsAPI.get(id); setComplaint(data); setUpdateStatus(data.status); } catch {} setLoading(false); }; load(); }, [id]);

  const handleStatusUpdate = async () => {
    if (!updateStatus) return; setUpdating(true);
    try { const fd = new FormData(); fd.append('status', updateStatus); if (note) fd.append('note', note); await complaintsAPI.updateStatus(id, fd); toast.success('Status updated'); setNote(''); setComplaint(prev => ({ ...prev, status: updateStatus })); } catch (err) { toast.error(err.response?.data?.detail || 'Update failed'); }
    setUpdating(false);
  };

  const handleConfirm = async () => {
    if (!rating) return toast.error('Please select a rating'); setConfirming(true);
    try { await complaintsAPI.confirmResolution(id, { rating, feedback }); toast.success('Resolution confirmed!'); setComplaint(prev => ({ ...prev, status: 'closed' })); } catch (err) { toast.error(err.response?.data?.detail || 'Confirmation failed'); }
    setConfirming(false);
  };

  const handleUpvote = async () => { try { const { data } = await complaintsAPI.upvote(id); setComplaint((prev) => ({ ...prev, upvote_count: data.upvote_count ?? data.count, has_upvoted: data.has_upvoted ?? data.upvoted })); } catch { toast.error('Upvote failed'); } };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!complaint) return <div className="p-8 text-center text-slate-500">Complaint not found</div>;

  const c = complaint;
  const isOfficer = ['field_officer', 'dept_head', 'admin'].includes(user?.role);
  const isCitizenOwner = user?.id === c.citizen?.id && c.status === 'resolved';

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <Link to="/complaints" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-sm font-medium">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span> Back to Complaints
        </Link>
      </div>

      <div className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden animate-slide-up">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center px-3 py-1 rounded-md bg-primary/20 text-primary font-mono text-xs font-bold mb-3 border border-primary/30 shadow-glow-primary">{c.complaint_id}</div>
            <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">{c.title}</h1>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <span className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${STATUS_BADGE[c.status] || 'bg-white/5 text-slate-300 border-white/10'}`}>
              <span className="material-symbols-outlined text-[16px]">schedule</span> {c.status?.replace('_', ' ')}
            </span>
            <span className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 text-xs font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[16px]">warning</span> {c.priority}
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 pt-6 border-t border-white/10 relative z-10">
          {[{ l: 'Submitted', v: c.created_at?.slice(0, 10) }, { l: 'Category', v: c.category?.name }, { l: 'Department', v: c.department?.name }, { l: 'Ward', v: c.ward || '—' }].map((item) => (
            <div key={item.l}>
              <p className="text-[11px] text-slate-400 uppercase font-bold tracking-widest mb-1.5">{item.l}</p>
              <p className="text-sm font-semibold text-slate-200">{item.v || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-[65%] space-y-6">
          <section className="glass-panel p-6 md:p-8 rounded-3xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2"><span className="material-symbols-outlined text-primary">description</span> Description</h3>
            <p className="text-slate-300 leading-relaxed text-sm md:text-base">{c.description}</p>
          </section>

          <section className="glass-panel p-6 md:p-8 rounded-3xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2"><span className="material-symbols-outlined text-primary">location_on</span> Location Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-dark-900/50 rounded-xl p-4 border border-white/5"><p className="text-xs text-slate-400 uppercase font-bold mb-1">Address</p><p className="text-sm font-medium text-slate-200">{c.address}</p></div>
              <div className="bg-dark-900/50 rounded-xl p-4 border border-white/5"><p className="text-xs text-slate-400 uppercase font-bold mb-1">Coordinates</p><p className="text-sm font-medium text-slate-200">{c.latitude && c.longitude ? `${c.latitude}, ${c.longitude}` : '—'}</p></div>
            </div>
          </section>

          {c.history?.length > 0 && (
            <section className="glass-panel p-6 md:p-8 rounded-3xl animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <h3 className="text-xl font-bold mb-8 text-white flex items-center gap-2"><span className="material-symbols-outlined text-primary">history_toggle_off</span> Timeline</h3>
              <div className="space-y-8 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-white/10">
                {c.history.map((h, i) => (
                  <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className={`flex items-center justify-center w-6 h-6 rounded-full border-4 border-dark-800 ${TIMELINE_COLORS[h.new_status] || 'bg-slate-500'} absolute left-0 md:left-1/2 -translate-x-0 md:-translate-x-1/2 shadow-lg`}></div>
                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] bg-dark-900/60 p-4 rounded-xl border border-white/5 shadow-glass backdrop-blur-md transition-transform group-hover:-translate-y-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-200 capitalize text-sm">{h.new_status?.replace('_', ' ')}</span>
                        <span className="text-[10px] font-mono text-primary">{new Date(h.changed_at).toLocaleDateString()}</span>
                      </div>
                      {h.note && <p className="text-xs text-slate-400 leading-relaxed">{h.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="lg:w-[35%] space-y-6">
          <section className="glass-panel p-6 rounded-3xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-lg font-bold mb-6 text-white">Issue Details</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-white/5"><span className="text-sm text-slate-400">Reporter</span><span className="text-sm font-semibold text-slate-200">{c.citizen?.first_name || c.citizen?.username || '—'}</span></div>
              <div className="flex justify-between items-center py-3 border-b border-white/5"><span className="text-sm text-slate-400">Assigned To</span><span className="text-sm font-semibold text-slate-200">{c.assigned_to?.first_name || 'Unassigned'}</span></div>
              <div className="flex justify-between items-center py-3 border-b border-white/5"><span className="text-sm text-slate-400">Support</span><button onClick={handleUpvote} className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold transition-all ${c.has_upvoted ? 'bg-accent/20 text-accent border border-accent/30 shadow-glow-accent' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}><span>▲</span> {c.upvote_count || 0}</button></div>
            </div>
          </section>

          {isOfficer && (
            <section className="p-1 rounded-3xl bg-gradient-to-br from-primary/30 via-dark-800 to-dark-900 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="glass-panel p-6 rounded-[22px] h-full border-0">
                <h3 className="text-lg font-bold mb-6 text-white flex items-center gap-2"><span className="material-symbols-outlined text-primary">admin_panel_settings</span> Manage Issue</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Update Status</label>
                    <select className="glass-input w-full [&>option]:bg-dark-900" value={updateStatus} onChange={(e) => setUpdateStatus(e.target.value)}>
                      {['pending', 'in_progress', 'resolved', 'escalated'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Add Note</label>
                    <textarea className="glass-input w-full h-24 resize-none" placeholder="Provide an update..." value={note} onChange={(e) => setNote(e.target.value)} />
                  </div>
                  <button onClick={handleStatusUpdate} disabled={updating} className="w-full btn-primary mt-2">
                    {updating ? 'Updating...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </section>
          )}

          {isCitizenOwner && (
            <section className="p-1 rounded-3xl bg-gradient-to-br from-green-500/30 via-dark-800 to-dark-900 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="glass-panel p-6 rounded-[22px] border-0">
                <h3 className="text-lg font-bold mb-2 text-white flex items-center gap-2"><span className="material-symbols-outlined text-green-400">verified</span> Confirm Resolution</h3>
                <p className="text-xs text-slate-400 mb-6">Please rate the service to close this issue.</p>
                <div className="space-y-4">
                  <div className="flex justify-center gap-3 bg-dark-900/50 p-3 rounded-xl border border-white/5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span key={s} onClick={() => setRating(s)} className={`material-symbols-outlined cursor-pointer text-3xl transition-all ${s <= rating ? 'text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'text-slate-600 hover:text-green-400/50'}`}>star</span>
                    ))}
                  </div>
                  <textarea className="glass-input w-full h-20 resize-none" placeholder="Leave feedback (optional)..." value={feedback} onChange={(e) => setFeedback(e.target.value)} />
                  <button onClick={handleConfirm} disabled={confirming} className="w-full bg-green-500 hover:bg-green-400 text-white font-bold py-3 px-6 rounded-full transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)] disabled:opacity-50 mt-2">
                    {confirming ? 'Confirming...' : 'Confirm & Close'}
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
