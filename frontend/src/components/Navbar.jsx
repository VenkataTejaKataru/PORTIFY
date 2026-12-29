import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'Templates', href: '#templates' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState('#home');
  const { isAuthenticated, demoSession } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHashClick = (e, href) => {
    if (location.pathname !== '/') return;
    e.preventDefault();
    setActive(href);
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-4 sm:px-6">
      <nav
        className={`mx-auto max-w-6xl rounded-2xl transition-all duration-300 ${
          scrolled
            ? 'glass-panel-strong py-2.5 px-4 sm:px-5 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
            : 'bg-white/[0.03] backdrop-blur-lg border border-white/[0.07] py-3 px-4 sm:px-6'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <Logo size="sm" />

          <div className="hidden md:flex items-center gap-1 rounded-xl bg-white/[0.03] border border-white/[0.06] p-1">
            {NAV_LINKS.map((item) => {
              const isActive = active === item.href && location.pathname === '/';
              return (
                <a
                  key={item.href}
                  href={`/${item.href}`}
                  onClick={(e) => handleHashClick(e, item.href)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-white/[0.1] border border-white/[0.12] -z-10"
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated || demoSession ? (
              <Link to="/dashboard" className="btn-primary py-2 px-4 text-xs">
                <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost py-2 px-3.5 text-xs">
                  Login
                </Link>
                <Link to="/signup" className="btn-primary py-2 px-4 text-xs">
                  Get Started <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden rounded-xl p-2 text-slate-300 hover:bg-white/[0.08] hover:text-white"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden"
            >
              <div className="pt-4 pb-2 space-y-1 border-t border-white/[0.08] mt-3">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={`/${item.href}`}
                    onClick={(e) => handleHashClick(e, item.href)}
                    className="block px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="grid grid-cols-2 gap-2 pt-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-glass text-xs py-2.5">
                    Login
                  </Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-primary text-xs py-2.5">
                    Get Started
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
