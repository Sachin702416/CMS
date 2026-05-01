import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, complaintsAPI, authAPI } from '../services/api';
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const STATUS_COLORS = { pending: '#F59E0B', in_progress: '#3B82F6', resolved: '#10B981', escalated: '#EF4444', closed: '#64748B' };

const STAT_META = [
  { key: 'total', label: 'Total', borderColor: 'border-l-primary', iconColor: 'text-primary' },
  { key: 'pending', label: 'Pending', borderColor: 'border-l-yellow-500', iconColor: 'text-yellow-500' },
  { key: 'in_progress', label: 'In Progress', borderColor: 'border-l-blue-500', iconColor: 'text-blue-500' },
  { key: 'resolved', label: 'Resolved', borderColor: 'border-l-green-500', iconColor: 'text-green-500' },
  { key: 'escalated', label: 'Escalated', borderColor: 'border-l-red-500', iconColor: 'text-red-500' },
  { key: 'resolution_rate', label: 'Res. Rate', borderColor: 'border-l-accent', iconColor: 'text-accent', suffix: '%' },
];

const DUMMY_SUMMARY = { total: 1247, pending: 89, in_progress: 156, resolved: 934, escalated: 68, resolution_rate: 74.9 };
const DUMMY_TREND = [
  { date: '2026-03-05', count: 28 }, { date: '2026-03-06', count: 19 }, { date: '2026-03-07', count: 35 }, { date: '2026-03-08', count: 27 },
  { date: '2026-03-09', count: 14 }, { date: '2026-03-10', count: 21 }, { date: '2026-03-11', count: 33 }, { date: '2026-03-12', count: 26 }
];
const DUMMY_STATUS = [{ status: 'pending', count: 89 }, { status: 'in_progress', count: 156 }, { status: 'resolved', count: 934 }, { status: 'escalated', count: 68 }];
const DUMMY_RECENT = [
  { id: 'demo-1', complaint_id: 'CFC-2026-001', title: 'Pothole on MG Road near High Court', status: 'in_progress', priority: 'high', created_at: '2026-03-13', _demo: true },
  { id: 'demo-2', complaint_id: 'CFC-2026-002', title: 'Street light not working — Sapna Sangeeta', status: 'pending', priority: 'medium', created_at: '2026-03-12', _demo: true },
  { id: 'demo-3', complaint_id: 'CFC-2026-003', title: 'Garbage overflow near Rajwada Square', status: 'resolved', priority: 'urgent', created_at: '2026-03-11', _demo: true },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(DUMMY_SUMMARY);
  const [trend, setTrend] = useState(DUMMY_TREND);
  const [statusData, setStatusData] = useState(DUMMY_STATUS);
  const [recent, setRecent] = useState(DUMMY_RECENT);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, trendRes, statusRes, recentRes] = await Promise.all([
          analyticsAPI.summary(), analyticsAPI.trend({ days: 14 }), analyticsAPI.statusBreakdown(), complaintsAPI.list({ page_size: 5, ordering: '-created_at' }),
        ]);
        if (sumRes.data?.total) setSummary(sumRes.data);
        if (trendRes.data?.length) setTrend(trendRes.data);
        if (statusRes.data?.length) setStatusData(statusRes.data);
        const list = recentRes.data?.results || recentRes.data || [];
        if (list.length) setRecent([...list, ...DUMMY_RECENT]);
      } catch { /* use dummy */ }
    };
    load();
    if (user?.role === 'admin') authAPI.getApprovalCount().then(r => setPendingCount(r.data.count || 0)).catch(()=>{});
  }, [user]);

  const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

  const statusBadge = (s) => {
    const map = { pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', in_progress: 'bg-blue-500/10 text-blue-400 border-blue-500/20', resolved: 'bg-green-500/10 text-green-400 border-green-500/20', escalated: 'bg-red-500/10 text-red-400 border-red-500/20' };
    return map[s] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white tracking-tight">{greeting()}, {user?.first_name || user?.username}</h1>
        <p className="text-slate-400 mt-1">Here's your operational overview for today.</p>
      </header>

      {user?.role === 'admin' && pendingCount > 0 && (
        <div className="glass-panel border-l-4 border-l-accent p-6 rounded-2xl flex items-center justify-between shadow-glow-accent animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center border border-accent/30"><span className="material-symbols-outlined text-accent text-2xl animate-pulse">admin_panel_settings</span></div>
            <div><h3 className="text-lg font-bold text-white">{pendingCount} {pendingCount === 1 ? 'User' : 'Users'} Waiting for Approval</h3><p className="text-sm text-slate-400">Field officers require your authorization.</p></div>
          </div>
          <button onClick={() => navigate('/admin/approvals')} className="btn-accent relative z-10 text-sm py-2 px-5 flex items-center gap-2">Review Now <span className="material-symbols-outlined text-[18px]">arrow_forward</span></button>
        </div>
      )}

      {summary && (
        <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {STAT_META.map((s, i) => (
            <div key={s.key} className={`glass-card p-5 rounded-2xl border-l-2 ${s.borderColor} hover:-translate-y-1 transition-transform duration-300`} style={{ animation: `slideUp 0.4s ease forwards ${i * 0.05}s`, opacity: 0 }}>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{s.label}</p>
              <h3 className="text-3xl font-bold text-white mt-2">{summary[s.key] != null ? `${summary[s.key]}${s.suffix || ''}` : '—'}</h3>
            </div>
          ))}
        </section>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <h4 className="font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">trending_up</span> 14-Day Trend</h4>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(d) => d?.slice(5)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(9, 9, 11, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} itemStyle={{ color: '#fff' }} />
              <Area type="monotone" dataKey="count" stroke="#6366F1" fill="url(#trendGrad)" strokeWidth={3} activeDot={{ r: 6, fill: '#F97316', stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex flex-col">
          <h4 className="font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">pie_chart</span> Status Split</h4>
          <div className="flex-1 flex flex-col justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} stroke="none">
                  {statusData.map((d, i) => <Cell key={i} fill={STATUS_COLORS[d.status] || '#94a3b8'} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'rgba(9, 9, 11, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-y-3 mt-4">
              {statusData.map((d) => (
                <div key={d.status} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full shadow-md" style={{ backgroundColor: STATUS_COLORS[d.status] || '#94a3b8' }} />
                  <span className="text-slate-300 capitalize">{d.status?.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
          <h4 className="font-bold text-white flex items-center gap-2"><span className="material-symbols-outlined text-primary">list_alt</span> Recent Complaints</h4>
          <button className="text-sm font-semibold text-primary hover:text-indigo-400 transition-colors" onClick={() => navigate('/complaints')}>View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-dark-800/50 text-slate-400 text-xs uppercase tracking-widest">
                <th className="px-6 py-4 font-semibold">ID</th>
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Priority</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {recent.map((c) => (
                <tr key={c.id} className={`glass-table-row ${c._demo ? 'opacity-60' : 'cursor-pointer'}`} onClick={() => !c._demo && navigate(`/complaints/${c.id}`)}>
                  <td className="px-6 py-4"><span className="font-mono text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded border border-primary/20">{c.complaint_id}</span></td>
                  <td className="px-6 py-4 font-medium text-slate-200">{c.title}</td>
                  <td className="px-6 py-4"><span className={`px-3 py-1 text-[10px] uppercase tracking-wider font-bold rounded-full border ${statusBadge(c.status)}`}>{c.status?.replace('_', ' ')}</span></td>
                  <td className="px-6 py-4 capitalize text-slate-400">{c.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
