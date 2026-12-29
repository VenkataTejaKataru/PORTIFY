import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  LayoutTemplate,
  FileText,
  BarChart3,
  Settings,
  HelpCircle,
  Shield,
  LogOut,
  Menu,
  X,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { AuroraBackground } from '../animations/motionPrimitives';
import { useAuth } from '../context/AuthContext';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Portfolios', to: '/portfolios', icon: Briefcase },
  { label: 'Create Portfolio', to: '/builder', icon: PlusCircle },
  { label: 'Live Editor', to: '/editor', icon: Sliders },
  { label: 'Templates', to: '/templates', icon: LayoutTemplate },
  { label: 'Resume Builder', to: '/resume', icon: FileText },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Help & Support', to: '/support', icon: HelpCircle },
];

export function DashboardLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, isAdmin, demoSession, logout, exitDemoSandbox } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    if (demoSession) {
      exitDemoSandbox();
      navigate('/');
      return;
    }
    await logout();
    navigate('/');
  };

  const navContent = (
    <div className="flex flex-col h-full p-4">
      <div className="px-2 pb-5 pt-1 flex items-center justify-between">
        <Logo size="sm" showTag />
        <button onClick={() => setDrawerOpen(false)} className="lg:hidden text-slate-400 hover:text-white p-1">
          <X className="h-5 w-5" />
        </button>
      </div>

      {demoSession && (
        <div className="mb-4 rounded-xl border border-cyan-400/25 bg-cyan-500/10 p-3 text-[11px] text-cyan-100">
          <div className="flex items-center gap-1.5 font-semibold text-cyan-200 mb-0.5">
            <Sparkles className="h-3 w-3" /> Demo Sandbox
          </div>
          Local preview mode. <Link to="/signup" className="underline hover:text-white">Sign up</Link> with PostgreSQL to publish live.
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {SIDEBAR_ITEMS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-violet-500/20 to-cyan-500/10 text-white border border-violet-400/25 shadow-[0_4px_20px_rgba(139,92,246,0.12)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <NavLink
            to="/admin"
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all mt-2 ${
                isActive
                  ? 'bg-rose-500/20 text-rose-100 border border-rose-400/30'
                  : 'text-rose-300/80 hover:text-rose-100 hover:bg-rose-500/10 border border-transparent'
              }`
            }
          >
            <Shield className="h-4 w-4 shrink-0" />
            <span>Admin Console</span>
          </NavLink>
        )}
      </nav>

      <div className="pt-4 mt-4 border-t border-white/[0.08] space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {(user?.fullName || 'Demo').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user?.fullName || 'Demo Explorer'}</div>
            <div className="text-[11px] text-slate-400 truncate">
              {demoSession ? 'Sandbox Preview' : `${user?.subscription?.plan || 'FREE'} Plan`}
            </div>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.09] hover:text-white transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          {demoSession ? 'Exit Sandbox' : 'Log Out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex relative bg-[#080B14]">
      <AuroraBackground intensity="subtle" />

      {/* Desktop Floating Glass Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 p-4 sticky top-0 h-screen">
        <div className="h-full rounded-3xl glass-panel-strong overflow-hidden">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative w-64 h-full bg-[#0C1120] border-r border-white/10 z-10"
            >
              {navContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 glass-panel-strong border-b border-white/[0.08]">
          <button onClick={() => setDrawerOpen(true)} className="p-2 rounded-xl text-slate-300 hover:bg-white/[0.06]">
            <Menu className="h-5 w-5" />
          </button>
          <Logo size="sm" />
          <Link to="/builder" className="btn-primary py-1.5 px-3 text-xs">New</Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
