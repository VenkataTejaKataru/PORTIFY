import { useEffect, useState } from 'react';
import { Shield, Users, Globe, Eye, LayoutTemplate } from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export function AdminDashboardPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [logs, setLogs] = useState([]);

  const load = async () => {
    try {
      const [s, u, p, l] = await Promise.all([
        api.admin.stats(),
        api.admin.users(),
        api.admin.portfolios(),
        api.admin.logs(),
      ]);
      setStats(s.data);
      setUsers(u.data.users || []);
      setPortfolios(p.data.portfolios || []);
      setLogs(l.data.logs || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="glass-card p-10 text-center space-y-3">
        <Shield className="h-10 w-10 text-rose-400 mx-auto" />
        <h2 className="font-display text-xl font-bold text-white">Administrator Access Required</h2>
        <p className="text-sm text-slate-400">This console is restricted via RBAC to accounts with the ADMIN role.</p>
      </div>
    );
  }

  const updatePlan = async (userId, plan) => {
    try {
      await api.admin.updateUser(userId, { plan });
      toast.success('Subscription plan updated.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <PageTransition className="space-y-7">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-rose-300 font-semibold">
          <Shield className="h-3.5 w-3.5" /> Role-Based Admin Console
        </span>
        <h1 className="font-display text-3xl font-bold text-white mt-1">Platform Administration</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats?.totalUsers ?? '—', icon: Users },
          { label: 'Total Portfolios', value: stats?.totalPortfolios ?? '—', icon: LayoutTemplate },
          { label: 'Published Live', value: stats?.publishedPortfolios ?? '—', icon: Globe },
          { label: 'Platform Views', value: stats?.totalViews ?? '—', icon: Eye },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="glass-card p-5 space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>{label}</span>
              <Icon className="h-4 w-4 text-violet-300" />
            </div>
            <div className="font-display text-3xl font-bold text-white">{value}</div>
          </div>
        ))}
      </div>

      <div className="glass-card p-6 overflow-x-auto space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">User & Subscription Management</h2>
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-white/[0.08]">
            <tr>
              <th className="py-2.5 pr-4">Name</th>
              <th className="py-2.5 pr-4">Email</th>
              <th className="py-2.5 pr-4">Role</th>
              <th className="py-2.5 pr-4">Portfolios</th>
              <th className="py-2.5">Plan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-4 font-medium text-white">{u.fullName}</td>
                <td className="py-3 pr-4 text-slate-400">{u.email}</td>
                <td className="py-3 pr-4 text-violet-300 font-mono">{u.role}</td>
                <td className="py-3 pr-4 text-slate-300">{u._count?.portfolios || 0}</td>
                <td className="py-3">
                  <select
                    value={u.subscription?.plan || 'FREE'}
                    onChange={(e) => updatePlan(u.id, e.target.value)}
                    className="glass-select py-1 px-2 text-xs w-28 bg-[#0F1525]"
                  >
                    <option value="FREE">FREE</option>
                    <option value="PRO">PRO</option>
                    <option value="PREMIUM">PREMIUM</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-white">Recent Portfolios ({portfolios.length})</h2>
          <ul className="space-y-2 text-xs">
            {portfolios.slice(0, 8).map((p) => (
              <li key={p.id} className="flex justify-between gap-2 border-b border-white/[0.05] pb-2">
                <span className="text-white font-medium">{p.title} <span className="text-slate-500">({p.user?.email})</span></span>
                <span className={p.isPublished ? 'text-emerald-400' : 'text-slate-400'}>{p.isPublished ? 'Live' : 'Draft'}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-white">Activity Audit Log</h2>
          <ul className="space-y-2 text-xs">
            {logs.slice(0, 8).map((log) => (
              <li key={log.id} className="flex justify-between gap-2 border-b border-white/[0.05] pb-2">
                <span className="text-slate-200">{log.action} <span className="text-slate-500">· {log.user?.email || 'system'}</span></span>
                <span className="text-slate-500 shrink-0">{new Date(log.createdAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PageTransition>
  );
}
