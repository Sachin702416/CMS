import { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

const STATUS_COLORS = { pending: '#F59E0B', in_progress: '#3B82F6', resolved: '#10B981', escalated: '#EF4444', closed: '#64748B' };
const DAY_OPTIONS = [7, 14, 30, 60];

const DUMMY_A_SUMMARY = { total: 1247, resolution_rate: 74.9, avg_resolution_hours: 36, escalated: 68 };
const DUMMY_A_TREND = [{ date: '2026-03-08', count: 27 }, { date: '2026-03-09', count: 14 }, { date: '2026-03-10', count: 21 }, { date: '2026-03-11', count: 33 }, { date: '2026-03-12', count: 26 }, { date: '2026-03-13', count: 29 }];
const DUMMY_A_CATS = [{ category__name: 'Roads & Potholes', count: 387 }, { category__name: 'Water Supply', count: 234 }, { category__name: 'Garbage & Sanitation', count: 198 }];
const DUMMY_A_STATUS = [{ status: 'pending', count: 89 }, { status: 'in_progress', count: 156 }, { status: 'resolved', count: 934 }, { status: 'escalated', count: 68 }];
const DUMMY_A_DEPTS = [{ department__name: 'Public Works', total: 387, resolved: 312, escalated: 18, resolution_rate: 81 }, { department__name: 'Water Department', total: 234, resolved: 178, escalated: 14, resolution_rate: 76 }];

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(DUMMY_A_SUMMARY);
  const [trend, setTrend] = useState(DUMMY_A_TREND);
  const [categories, setCategories] = useState(DUMMY_A_CATS);
  const [statusData, setStatusData] = useState(DUMMY_A_STATUS);
  const [departments, setDepartments] = useState(DUMMY_A_DEPTS);
  const [days, setDays] = useState(30);

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, catRes, statusRes, deptRes] = await Promise.all([analyticsAPI.summary(), analyticsAPI.categoryBreakdown(), analyticsAPI.statusBreakdown(), analyticsAPI.departmentBreakdown()]);
        if (sumRes.data?.total) setSummary(sumRes.data);
        if (catRes.data?.length) setCategories(catRes.data);
        if (statusRes.data?.length) setStatusData(statusRes.data);
        if (deptRes.data?.length) setDepartments(deptRes.data);
      } catch { /* dummy */ }
    };
    load();
  }, []);

  useEffect(() => { analyticsAPI.trend({ days }).then(({ data }) => { if (data?.length) setTrend(data); }).catch(()=>{}); }, [days]);

  const stats = [
    { label: 'Total Complaints', value: summary.total, border: 'border-l-primary', icon: 'monitoring', color: 'text-primary' },
    { label: 'Resolution Rate', value: `${summary.resolution_rate || 0}%`, border: 'border-l-green-500', icon: 'check_circle', color: 'text-green-500' },
    { label: 'Avg Res. Hours', value: `${summary.avg_resolution_hours || 0}h`, border: 'border-l-blue-500', icon: 'schedule', color: 'text-blue-500' },
    { label: 'Escalated', value: summary.escalated || 0, border: 'border-l-red-500', icon: 'priority_high', color: 'text-red-500' },
  ];

  const maxCat = categories.length > 0 ? Math.max(...categories.map((c) => c.count)) : 1;

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Analytics</h2>
          <p className="text-slate-400">Insights & Performance</p>
        </div>
        <div className="flex gap-2 p-1 bg-dark-800 rounded-full border border-white/5">
          {DAY_OPTIONS.map((d) => (
            <button key={d} onClick={() => setDays(d)} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${days === d ? 'bg-primary text-white shadow-glow-primary' : 'text-slate-400 hover:text-white'}`}>{d}D</button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div key={s.label} className={`glass-card p-6 border-l-2 ${s.border} rounded-2xl flex justify-between items-start`}>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{s.label}</p>
              <p className="text-3xl font-bold text-white">{s.value}</p>
            </div>
            <div className="p-2 bg-white/5 rounded-xl"><span className={`material-symbols-outlined ${s.color}`}>{s.icon}</span></div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">timeline</span> Complaint Volume</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={trend}>
            <defs>
              <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366F1" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(d) => d?.slice(5)} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(9, 9, 11, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} itemStyle={{ color: '#fff' }} />
            <Area type="monotone" dataKey="count" stroke="#6366F1" fill="url(#aGrad)" strokeWidth={3} activeDot={{ r: 6, fill: '#F97316' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">category</span> By Category</h3>
          <div className="space-y-5">
            {categories.map((cat) => (
              <div key={cat.category__name || cat.name}>
                <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2"><span>{cat.category__name || cat.name}</span><span>{cat.count}</span></div>
                <div className="w-full bg-dark-800 h-2 rounded-full overflow-hidden border border-white/5"><div className="bg-gradient-to-r from-primary to-accent h-full rounded-full" style={{ width: `${(cat.count / maxCat) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center">
          <h3 className="font-bold text-white mb-4 self-start flex items-center gap-2"><span className="material-symbols-outlined text-primary">donut_large</span> Status Split</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={2} stroke="none">
                {statusData.map((d, i) => <Cell key={i} fill={STATUS_COLORS[d.status] || '#94a3b8'} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'rgba(9, 9, 11, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 w-full max-w-xs mt-4">
            {statusData.map((d) => (
              <div key={d.status} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.status] }} />
                <span className="text-xs font-medium text-slate-300">{d.status?.replace('_', ' ')} ({d.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/[0.02]"><h3 className="font-bold text-white flex items-center gap-2"><span className="material-symbols-outlined text-primary">corporate_fare</span> Department Performance</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-dark-800/50 text-slate-400 text-xs uppercase font-bold tracking-widest">
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4 text-center">Total</th>
                <th className="px-6 py-4 text-center">Resolved</th>
                <th className="px-6 py-4">Resolution Rate</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {departments.map((d) => {
                const rate = d.resolution_rate || 0;
                const color = rate >= 75 ? 'bg-green-500' : rate >= 50 ? 'bg-yellow-500' : 'bg-red-500';
                return (
                  <tr key={d.department__name || d.name} className="glass-table-row">
                    <td className="px-6 py-4 font-semibold text-slate-200">{d.department__name || d.name}</td>
                    <td className="px-6 py-4 text-center text-slate-300">{d.total}</td>
                    <td className="px-6 py-4 text-center text-slate-300">{d.resolved}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 bg-dark-800 h-1.5 rounded-full overflow-hidden"><div className={`${color} h-full rounded-full`} style={{ width: `${rate}%` }} /></div>
                        <span className="text-xs font-bold text-slate-300 w-8">{rate}%</span>
                      </div>
                    </td>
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
