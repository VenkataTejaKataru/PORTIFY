import { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from 'recharts';
import { Eye, Users, MousePointerClick, Globe, Info } from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export function AnalyticsPage() {
  const { isAuthenticated, demoSession } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || demoSession) {
      setLoading(false);
      return;
    }
    api.analytics
      .overview()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [isAuthenticated, demoSession]);

  const summary = data?.summary || { totalViews: 0, uniqueVisitors: 0, publishedCount: 0, projectClicks: 0 };

  return (
    <PageTransition className="space-y-7">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">Real visitor tracking powered by PostgreSQL — we never display invented metrics.</p>
      </div>

      {(!data?.hasRealData || demoSession) && !loading && (
        <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/10 p-4 flex items-start gap-3 text-xs text-cyan-100">
          <Info className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-white">No real visitor events recorded yet.</p>
            <p className="text-cyan-100/80 mt-0.5">
              {demoSession
                ? 'You are in Demo Sandbox mode. Connect PostgreSQL, publish a portfolio, and share its link to collect real views, referrers, and project clicks.'
                : 'Publish a portfolio and share your /p/:slug URL. Visits, unique hashed visitors, device categories, referrers, and project clicks will appear here automatically.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Views', value: summary.totalViews, icon: Eye, color: 'text-violet-300 bg-violet-500/15' },
          { label: 'Unique Visitors (30d)', value: summary.uniqueVisitors, icon: Users, color: 'text-cyan-300 bg-cyan-500/15' },
          { label: 'Project Clicks', value: summary.projectClicks, icon: MousePointerClick, color: 'text-emerald-300 bg-emerald-500/15' },
          { label: 'Published Portfolios', value: summary.publishedCount, icon: Globe, color: 'text-purple-300 bg-purple-500/15' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{label}</span>
              <span className={`h-8 w-8 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="font-display text-3xl font-bold text-white">{loading ? '…' : value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Visitor Trends (Last 30 Days)</h2>
          <div className="h-64">
            {data?.trend?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.trend}>
                  <defs>
                    <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="views" stroke="#8B5CF6" fillOpacity={1} fill="url(#viewsGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 border border-dashed border-white/10 rounded-2xl">
                Awaiting real visitor traffic data
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">Referral Sources</h2>
          {data?.referrers?.length ? (
            <ul className="space-y-3">
              {data.referrers.map((r) => (
                <li key={r.source} className="flex items-center justify-between text-xs border-b border-white/[0.06] pb-2">
                  <span className="text-slate-200">{r.source}</span>
                  <span className="font-mono text-violet-300">{r.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">Referral attribution appears once visitors arrive via shared links.</p>
          )}
        </div>
      </div>

      <div className="glass-card p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">Most Viewed Projects</h2>
        <div className="h-56">
          {data?.topProjects?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topProjects}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0F1525', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="clicks" fill="#06B6D4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-500 border border-dashed border-white/10 rounded-2xl">
              Project click rankings appear after visitors click Code / Live Demo links
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
