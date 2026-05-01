import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ROLES = [
  { id: 'citizen', title: 'Citizen', icon: 'person', desc: 'Report issues and track their resolution progress.' },
  { id: 'field_officer', title: 'Field Officer', icon: 'engineering', desc: 'Manage assigned tasks and update issue status.' },
  { id: 'dept_head', title: 'Department Head', icon: 'account_balance', desc: 'Oversee department performance and analytics.' },
];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('citizen');
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '', last_name: '', username: '', email: '',
    phone: '', password: '', password2: '', department_id: ''
  });

  useEffect(() => {
    authAPI.getDepartments().then(({ data }) => setDepartments(data)).catch(() => {});
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) return toast.error('Passwords do not match');
    if (['field_officer', 'dept_head'].includes(role) && !form.department_id) return toast.error('Department is required for this role');
    
    setLoading(true);
    try {
      const payload = { ...form, role };
      if (role === 'citizen') delete payload.department_id;
      await authAPI.register(payload);
      toast.success(role === 'citizen' ? 'Registration successful! Please sign in.' : 'Registration submitted! Please wait for admin approval.');
      navigate('/login');
    } catch (err) {
      if (err.response?.data) {
        const errors = Object.entries(err.response.data).map(([k, v]) => `${k}: ${v}`).join(' | ');
        toast.error(errors);
      } else {
        toast.error('Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4 relative overflow-hidden py-12">
      {/* Animated Background */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[150px] animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[120px] animate-blob" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="w-full max-w-xl z-10 animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent text-white font-bold shadow-glow-primary mb-4 hover:scale-105 transition-transform">CMS</Link>
          <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-slate-400">Join the smart city initiative</p>
        </div>

        <div className="glass-panel p-6 md:p-8 rounded-3xl">
          {step === 1 ? (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4">Select your role</h3>
              <div className="space-y-4">
                {ROLES.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 flex items-center gap-4 ${
                      role === r.id 
                        ? 'bg-primary/20 border-primary shadow-[inset_0_0_20px_rgba(99,102,241,0.2)]' 
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${role === r.id ? 'bg-primary text-white shadow-glow-primary' : 'bg-dark-800 text-slate-400'}`}>
                      <span className="material-symbols-outlined text-2xl">{r.icon}</span>
                    </div>
                    <div>
                      <h4 className={`font-bold ${role === r.id ? 'text-white' : 'text-slate-200'}`}>{r.title}</h4>
                      <p className="text-sm text-slate-400 mt-1">{r.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => setStep(2)} className="w-full btn-primary py-3.5 mt-8 flex items-center justify-center gap-2">
                Continue <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <p className="text-center text-sm text-slate-400 mt-4">Already have an account? <Link to="/login" className="text-primary hover:text-indigo-400 transition-colors">Sign in</Link></p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-6 animate-fade-in">
              <button type="button" onClick={() => setStep(1)} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-6"><span className="material-symbols-outlined text-[18px]">arrow_back</span> Change role</button>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">First Name *</label><input required className="glass-input w-full" value={form.first_name} onChange={set('first_name')} /></div>
                <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">Last Name *</label><input required className="glass-input w-full" value={form.last_name} onChange={set('last_name')} /></div>
              </div>

              <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">Username *</label><input required className="glass-input w-full" value={form.username} onChange={set('username')} /></div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">Email *</label><input required type="email" className="glass-input w-full" value={form.email} onChange={set('email')} /></div>
                <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">Phone</label><input className="glass-input w-full" value={form.phone} onChange={set('phone')} /></div>
              </div>

              {['field_officer', 'dept_head'].includes(role) && (
                <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">Department *</label>
                  <select required className="glass-input w-full [&>option]:bg-dark-900" value={form.department_id} onChange={set('department_id')}>
                    <option value="">Select Department</option>
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">Password *</label><input required type="password" className="glass-input w-full" value={form.password} onChange={set('password')} /></div>
                <div className="space-y-1.5"><label className="text-xs font-medium text-slate-300 ml-1">Confirm Password *</label><input required type="password" className="glass-input w-full" value={form.password2} onChange={set('password2')} /></div>
              </div>

              <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 mt-8 shadow-glow-primary">
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
