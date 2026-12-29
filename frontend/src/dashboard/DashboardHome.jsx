import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Eye,
  Globe,
  FolderGit2,
  Sparkles,
  FileText,
  Sliders,
  ArrowRight,
  BarChart3,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DEMO_PORTFOLIO } from '../services/sampleData';

export function DashboardHome() {
  const { user, isAuthenticated, demoSession } = useAuth();
  const [portfolios, setPortfolios] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (isAuthenticated && !demoSession) {
        try {
          const [pRes, aRes] = await Promise.all([
            api.portfolios.list(),
            api.analytics.activity().catch(() => ({ data: { activities: [] } })),
          ]);
          if (active) {
            setPortfolios(pRes.data.portfolios || []);
            setActivities(aRes.data.activities || []);
          }
        } catch {
          if (active) setPortfolios([]);
        }
      } else {
        const localSaved = JSON.parse(localStorage.getItem('portify_demo_portfolio') || 'null');
        if (active) setPortfolios([localSaved || DEMO_PORTFOLIO]);
      }
      if (active) setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [isAuthenticated, demoSession]);

  const totalViews = portfolios.reduce((acc, p) => acc + (p.viewCount || 0), 0);
  const publishedCount = portfolios.filter((p) => p.isPublished).length;
  const recentProjects = portfolios.flatMap((p) => (p.projects || []).map((proj) => ({ ...proj, portfolioTitle: p.title }))).slice(0, 4);
  const completion = user?.profile?.completionScore ?? (portfolios[0] ? 78 : 20);

  const stats = [
    { label: 'Total Portfolio Views', value: demoSession ? '—' : totalViews, hint: demoSession ? 'Real tracking when published' : 'Across all public links', icon: Eye, color: 'text-violet-300 bg-violet-500/15' },
    { label: 'Published Portfolios', value: publishedCount, hint: `${portfolios.length} total created`, icon: Globe, color: 'text-cyan-300 bg-cyan-500/15' },
    { label: 'Showcased Projects', value: portfolios.reduce((a, p) => a + (p.projects?.length || 0), 0), hint: 'Imported & manually added', icon: FolderGit2, color: 'text-emerald-300 bg-emerald-500/15' },
    { label: 'Profile Completion', value: `${completion}%`, hint: 'Keep adding details', icon: CheckCircle2, color: 'text-purple-300 bg-purple-500/15' },
  ];

  return (
    <PageTransition className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-violet-300 mb-1">
            {demoSession ? 'Interactive Sandbox' : 'Creator Workspace'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Welcome back, {(user?.fullName || 'Explorer').split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your portfolios, craft AI-assisted copy, export resumes, and track real engagement.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/editor" className="btn-glass text-xs py-2.5 px-4">
            <Sliders className="h-3.5 w-3.5" /> Open Live Editor
          </Link>
          <Link to="/builder" className="btn-primary text-xs py-2.5 px-4">
            <PlusCircle className="h-3.5 w-3.5" /> Create Portfolio
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, hint, icon: Icon, color }) => (
          <div key={label} className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{label}</span>
              <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="font-display text-3xl font-bold text-white">{loading ? '…' : value}</div>
            <p className="text-[11px] text-slate-500">{hint}</p>
          </div>
        ))}
      </div>

      {/* Completion Bar + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Your Portfolios</h2>
            <Link to="/portfolios" className="text-xs text-violet-300 hover:text-white inline-flex items-center gap-1">
              Manage all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {portfolios.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center space-y-3">
              <p className="text-sm text-slate-300">No portfolios yet. Launch your first one with our 8-step builder.</p>
              <Link to="/builder" className="btn-primary text-xs py-2 px-4">Create Your First Portfolio</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {portfolios.slice(0, 4).map((p) => (
                <div key={p.id || p.slug} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 flex flex-wrap items-center justify-between gap-4 hover:border-white/15 transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm text-white">{p.title}</h3>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                        p.isDemo
                          ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/25'
                          : p.isPublished
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25'
                            : 'bg-slate-500/15 text-slate-300 border-slate-400/20'
                      }`}>
                        {p.isDemo ? 'Demo' : p.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Template: <span className="text-slate-300">{p.templateSlug}</span> · {p.projects?.length || 0} projects · {p.skills?.length || 0} skills
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/editor${p.id && !p.isDemo ? `?id=${p.id}` : ''}`} className="btn-glass py-1.5 px-3 text-xs">
                      Edit Live
                    </Link>
                    <Link to={`/builder${p.id && !p.isDemo ? `?id=${p.id}` : ''}`} className="btn-ghost py-1.5 px-3 text-xs">
                      Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-display font-semibold text-white">Profile Readiness</span>
              <span className="font-mono text-xs text-violet-300">{completion}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400 transition-all duration-700"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="text-xs text-slate-400">
              Complete your bio, social links, education, and at least 3 projects to maximize recruiter engagement.
            </p>
          </div>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-display text-base font-semibold text-white">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'New Portfolio', to: '/builder', icon: PlusCircle },
                { label: 'AI Assistant', to: '/editor', icon: Sparkles },
                { label: 'Build Resume', to: '/resume', icon: FileText },
                { label: 'View Analytics', to: '/analytics', icon: BarChart3 },
              ].map(({ label, to, icon: Icon }) => (
                <Link
                  key={label}
                  to={to}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] hover:border-violet-400/30 p-3 flex items-center gap-2.5 text-xs font-medium text-slate-200 transition-all"
                >
                  <Icon className="h-4 w-4 text-violet-300 shrink-0" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Projects & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Recent Projects</h2>
          {recentProjects.length === 0 ? (
            <p className="text-sm text-slate-500">Add projects inside the builder or import directly from GitHub.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recentProjects.map((proj, idx) => (
                <div key={proj.id || idx} className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 space-y-1.5">
                  <div className="font-semibold text-sm text-white truncate">{proj.name}</div>
                  <p className="text-xs text-slate-400 line-clamp-2">{proj.description}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(proj.technologies || []).slice(0, 3).map((t, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-slate-300">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-300" /> Recent Activity
          </h2>
          {activities.length === 0 ? (
            <p className="text-xs text-slate-500 leading-relaxed">
              {demoSession
                ? 'Activity logging persists real user events once connected to PostgreSQL.'
                : 'No recent events recorded yet. Create or publish a portfolio to see live activity.'}
            </p>
          ) : (
            <ul className="space-y-3">
              {activities.slice(0, 6).map((act) => (
                <li key={act.id} className="flex items-start justify-between gap-3 text-xs border-b border-white/[0.05] pb-2.5 last:border-0">
                  <span className="text-slate-200 font-medium">{act.action.replace(/_/g, ' ')}</span>
                  <span className="text-slate-500 shrink-0">{new Date(act.createdAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
