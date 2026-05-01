import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationsAPI } from '../../services/api';

const NAV_ITEMS = {
  admin: [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Analytics', path: '/analytics', icon: 'monitoring' },
    { label: 'Map View', path: '/map', icon: 'map' },
    { label: 'Users', path: '/admin/users', icon: 'group' },
    { label: 'Approvals', path: '/admin/approvals', icon: 'verified_user' },
  ],
  dept_head: [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Analytics', path: '/analytics', icon: 'monitoring' },
    { label: 'Map View', path: '/map', icon: 'map' },
    { label: 'Users', path: '/admin/users', icon: 'group' },
  ],
  field_officer: [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Map View', path: '/map', icon: 'map' },
  ],
  citizen: [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'My Complaints', path: '/complaints', icon: 'list_alt' },
    { label: 'New Complaint', path: '/complaints/new', icon: 'add_circle' },
    { label: 'Live Map', path: '/map', icon: 'map' },
  ],
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const profileRef = useRef(null);

  const navLinks = NAV_ITEMS[user?.role] || [];
  const initials = `${(user?.first_name?.[0] || '').toUpperCase()}${(user?.last_name?.[0] || '').toUpperCase()}` || user?.username?.[0]?.toUpperCase() || '?';

  useEffect(() => {
    const fetchUnread = async () => { try { const { data } = await notificationsAPI.unreadCount(); setUnreadCount(data.unread || 0); } catch {} };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => { if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen flex flex-col bg-dark-900 text-slate-200">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 glass-panel border-b-0 border-x-0 border-t-0 border-white/5 rounded-none px-4 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-glow-primary transition-all duration-300 group-hover:scale-105">CMS</div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight hidden sm:block">CMS</span>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-2">
            {navLinks.map((item) => {
              const isActive = location.pathname.startsWith(item.path) && (item.path !== '/dashboard' || location.pathname === '/dashboard');
              return (
                <Link key={item.path} to={item.path} className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${isActive ? 'bg-primary/20 text-primary shadow-[inset_0_0_15px_rgba(99,102,241,0.2)] border border-primary/30' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
                  <span className={`material-symbols-outlined text-[20px] ${isActive ? 'text-primary' : ''}`}>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/notifications" className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-white/5">
            <span className="material-symbols-outlined">notifications</span>
            {unreadCount > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent rounded-full shadow-glow-accent animate-pulse" />}
          </Link>
          
          <div className="relative hidden sm:block" ref={profileRef}>
            <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-3 p-1 pr-3 rounded-full border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all">
              <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center text-xs font-bold text-white border border-white/10">{initials}</div>
              <div className="text-left"><p className="text-sm font-semibold text-white leading-tight">{user?.first_name || user?.username}</p></div>
              <span className="material-symbols-outlined text-slate-400 text-sm">expand_more</span>
            </button>
            
            {profileOpen && (
              <div className="absolute right-0 mt-3 w-56 glass-panel rounded-xl py-2 shadow-2xl animate-fade-in border border-white/10 origin-top-right">
                <div className="px-4 py-3 border-b border-white/10 mb-2">
                  <p className="text-sm text-white font-semibold">{user?.first_name} {user?.last_name}</p>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                </div>
                <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors"><span className="material-symbols-outlined text-[18px]">person</span> Profile Settings</Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"><span className="material-symbols-outlined text-[18px]">logout</span> Sign Out</button>
              </div>
            )}
          </div>
          
          <button className="lg:hidden p-2 text-slate-400 hover:text-white" onClick={() => setMobileMenuOpen(true)}>
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] glass-panel flex flex-col items-center justify-center animate-fade-in">
          <button onClick={() => setMobileMenuOpen(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white"><span className="material-symbols-outlined text-3xl">close</span></button>
          <div className="flex flex-col items-center gap-8 w-full max-w-sm px-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-3xl font-bold shadow-glow-primary mb-4">CMS</div>
            <nav className="flex flex-col w-full gap-2">
              {navLinks.map((item) => (
                <Link key={item.path} to={item.path} className="flex items-center gap-4 px-6 py-4 rounded-2xl text-lg font-medium text-slate-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-all">
                  <span className="material-symbols-outlined text-primary">{item.icon}</span>{item.label}
                </Link>
              ))}
            </nav>
            <div className="w-full h-px bg-white/10 my-4" />
            <Link to="/profile" className="flex items-center gap-4 px-6 py-4 w-full rounded-2xl text-lg font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"><span className="material-symbols-outlined">person</span> Profile</Link>
            <button onClick={handleLogout} className="flex items-center justify-center gap-3 w-full py-4 mt-4 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all font-semibold"><span className="material-symbols-outlined">logout</span> Sign Out</button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden p-4 lg:p-8 animate-fade-in">
        <div className="max-w-[1600px] mx-auto w-full h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
