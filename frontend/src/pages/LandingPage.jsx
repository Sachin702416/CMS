import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-dark-900 text-slate-200 overflow-hidden relative">
      {/* Background Animated Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-blob"></div>
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[150px] animate-blob" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[60%] h-[60%] bg-indigo-900/30 rounded-full blur-[100px] animate-blob" style={{ animationDelay: '4s' }}></div>
      </div>

      <nav className="relative z-10 container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-glow-primary">CMS</div>
          <span className="text-xl font-bold tracking-tight text-white">Complaint Management</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <a href="#features" className="text-slate-400 hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="text-slate-400 hover:text-white transition-colors">How it works</a>
          <a href="#stats" className="text-slate-400 hover:text-white transition-colors">Impact</a>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="hidden sm:block text-slate-300 font-medium hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="btn-primary flex items-center gap-2">Get Started <span className="material-symbols-outlined text-sm">arrow_forward</span></Link>
            </>
          )}
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-6 pt-20 pb-32">
        <div className="max-w-4xl mx-auto text-center animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-accent text-sm font-semibold mb-8 border border-accent/20">
            <span className="relative flex h-2.5 w-2.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent"></span></span>
            Next-gen Civic Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-[1.1] mb-8">
            Report local issues.<br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-indigo-400 to-accent">Demand action.</span>
          </h1>
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            The modern operating system for city infrastructure. We connect citizens directly with the departments that fix problems.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary w-full sm:w-auto text-lg px-8 py-4">Report an Issue Now</Link>
            <a href="#how-it-works" className="btn-glass w-full sm:w-auto text-lg px-8 py-4 flex items-center justify-center gap-2">See how it works <span className="material-symbols-outlined text-sm">south</span></a>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          {[
            { icon: 'speed', title: 'Real-time Tracking', desc: 'Watch your complaint move from submitted to resolved with live updates and automated SLAs.', color: 'text-primary', bg: 'bg-primary/10' },
            { icon: 'map', title: 'Location Intelligence', desc: 'Pinpoint issues accurately using GPS. Prevent duplicates with our intelligent clustering engine.', color: 'text-accent', bg: 'bg-accent/10' },
            { icon: 'verified', title: 'Verified Resolution', desc: 'Issues aren\'t closed until you confirm they\'re fixed. Rate the service and hold departments accountable.', color: 'text-green-400', bg: 'bg-green-400/10' }
          ].map((f, i) => (
            <div key={i} className="glass-panel p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300">
              <div className={`w-14 h-14 rounded-xl ${f.bg} flex items-center justify-center mb-6`}>
                <span className={`material-symbols-outlined text-3xl ${f.color}`}>{f.icon}</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
              <p className="text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Stats Section */}
      <section id="stats" className="relative z-10 border-y border-white/5 bg-black/20 backdrop-blur-xl py-20">
        <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label: 'Issues Resolved', value: '45,210+' },
            { label: 'Avg Resolution Time', value: '36 hrs' },
            { label: 'Active Citizens', value: '12,400' },
            { label: 'City Departments', value: '8' }
          ].map((s, i) => (
            <div key={i}>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{s.value}</div>
              <div className="text-sm text-primary font-medium uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 container mx-auto px-6 py-12 border-t border-white/5 mt-20 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3 opacity-50 hover:opacity-100 transition-opacity">
          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-white font-bold text-xs">CMS</div>
          <span className="text-sm font-medium">© 2026 CMS Platform</span>
        </div>
        <div className="flex gap-6 text-sm text-slate-500">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">API Status</a>
        </div>
      </footer>
    </div>
  );
}
