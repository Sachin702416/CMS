import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../services/api';

const DUMMY_NOTIFS = [
  { id: 1, title: 'Complaint Assigned', message: 'You have been assigned to CFC-2026-001', complaint_id: 1, is_read: false, created_at: '2026-03-13T10:00:00Z' },
  { id: 2, title: 'Status Updated', message: 'Complaint CFC-2026-002 is now In Progress', complaint_id: 2, is_read: true, created_at: '2026-03-12T14:30:00Z' },
];

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(DUMMY_NOTIFS);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = async () => { setLoading(true); try { const { data } = await notificationsAPI.list(); if (data?.length) setNotifications(data); } catch {} setLoading(false); };
  useEffect(() => { load(); }, []);

  const handleMarkRead = async (id = null) => {
    try { await notificationsAPI.markRead(id); setNotifications(prev => prev.map(n => id ? (n.id === id ? { ...n, is_read: true } : n) : { ...n, is_read: true })); } catch {}
  };

  const filtered = filter === 'unread' ? notifications.filter((n) => !n.is_read) : notifications;

  return (
    <div className="max-w-4xl mx-auto space-y-6 flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 mb-2">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Notifications</h2>
          <p className="text-slate-400 mt-1">Updates on your complaints and tasks</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="glass-panel p-1.5 rounded-xl inline-flex gap-1">
            {[{ id: 'all', label: 'All' }, { id: 'unread', label: 'Unread' }].map((f) => (
              <button key={f.id} onClick={() => setFilter(f.id)} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filter === f.id ? 'bg-primary text-white shadow-glow-primary' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>{f.label}</button>
            ))}
          </div>
          {notifications.some((n) => !n.is_read) && (
            <button onClick={() => handleMarkRead()} className="text-sm font-medium text-accent hover:text-orange-400 transition-colors bg-accent/10 px-4 py-2 rounded-xl border border-accent/20">Mark All Read</button>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-8">
        {loading ? (
          <div className="flex justify-center py-12"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel p-16 rounded-3xl text-center border-dashed border-2 border-white/10 mt-4">
            <div className="w-16 h-16 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-6"><span className="material-symbols-outlined text-3xl text-slate-500">notifications_off</span></div>
            <h3 className="text-lg font-bold text-white mb-2">No notifications</h3>
            <p className="text-slate-400">You're all caught up!</p>
          </div>
        ) : (
          filtered.map((n, i) => (
            <div key={n.id} className={`glass-panel p-5 md:p-6 rounded-2xl transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 ${!n.is_read ? 'border-l-4 border-l-primary shadow-[0_4px_20px_-5px_rgba(99,102,241,0.2)]' : 'opacity-80 hover:opacity-100'}`} style={{ animation: `slideUp 0.3s ease forwards ${i * 0.05}s`, opacity: 0 }}>
              {!n.is_read && <div className="absolute top-6 right-6 w-2.5 h-2.5 rounded-full bg-primary shadow-glow-primary animate-pulse"></div>}
              
              <div className="flex gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${!n.is_read ? 'bg-primary/20 text-primary border-primary/30' : 'bg-dark-800 text-slate-400 border-white/10'}`}>
                  <span className="material-symbols-outlined text-[22px]">{n.title.includes('Assigned') ? 'assignment_ind' : n.title.includes('Status') ? 'published_with_changes' : 'notifications'}</span>
                </div>
                <div className="flex-1 pr-8">
                  <h4 className={`text-base font-bold mb-1 ${!n.is_read ? 'text-white' : 'text-slate-300'}`}>{n.title}</h4>
                  <p className="text-slate-400 text-sm leading-relaxed mb-3">{n.message}</p>
                  <div className="flex flex-wrap gap-4 text-xs">
                    <span className="font-mono text-slate-500">{new Date(n.created_at).toLocaleString()}</span>
                    {n.complaint_id && (
                      <button onClick={() => { if (!n.is_read) handleMarkRead(n.id); navigate(`/complaints/${n.complaint_id}`); }} className="font-semibold text-primary hover:text-indigo-400 transition-colors flex items-center gap-1">View Complaint <span className="material-symbols-outlined text-[14px]">arrow_forward</span></button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
