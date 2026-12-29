import { useEffect, useState } from 'react';
import { Save, CheckCircle2, XCircle, HelpCircle, Mail, BookOpen } from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { FAQS } from '../services/sampleData';

export function SettingsPage() {
  const { user, isAuthenticated, demoSession, refreshUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    professionalTitle: user?.profile?.professionalTitle || '',
    bio: user?.profile?.bio || '',
    location: user?.profile?.location || '',
    phone: user?.profile?.phone || '',
    githubUrl: user?.profile?.githubUrl || '',
    linkedinUrl: user?.profile?.linkedinUrl || '',
    websiteUrl: user?.profile?.websiteUrl || '',
  });
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.integrations.status().then((r) => setStatus(r.data)).catch(() => setStatus(null));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (demoSession || !isAuthenticated) {
      return toast.info('Sign in with PostgreSQL connected to save account settings.');
    }
    setSaving(true);
    try {
      await api.auth.updateProfile(form);
      await refreshUser();
      toast.success('Profile settings updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageTransition className="space-y-7 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your profile identity and inspect server-side integration status.</p>
      </div>

      <form onSubmit={handleSave} className="glass-card p-6 sm:p-7 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">Account Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} placeholder="Full Name" className="glass-input" />
          <input value={form.professionalTitle} onChange={(e) => setForm((f) => ({ ...f, professionalTitle: e.target.value }))} placeholder="Professional Title" className="glass-input" />
          <input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Location" className="glass-input" />
          <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="Phone" className="glass-input" />
          <input value={form.githubUrl} onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))} placeholder="GitHub URL" className="glass-input" />
          <input value={form.linkedinUrl} onChange={(e) => setForm((f) => ({ ...f, linkedinUrl: e.target.value }))} placeholder="LinkedIn URL" className="glass-input" />
        </div>
        <textarea rows={3} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} placeholder="Short bio..." className="glass-input" />
        <button type="submit" disabled={saving} className="btn-primary py-2.5 px-5 text-xs">
          <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <div className="glass-card p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">Server Integrations Status</h2>
        {!status ? (
          <p className="text-xs text-slate-400">Backend API offline — start the Express server to inspect live integration keys.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { label: 'AI Content Assistant (OpenAI / Gemini)', ok: status.aiConfigured },
              { label: 'Cloudinary Image Uploads', ok: status.cloudinaryConfigured },
              { label: 'SMTP Email Delivery', ok: status.smtpConfigured },
              { label: 'GitHub API Token (Optional higher limit)', ok: status.githubTokenConfigured },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-slate-200">{item.label}</span>
                {item.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" /> : <XCircle className="h-4 w-4 text-slate-500 shrink-0" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export function SupportPage() {
  return (
    <PageTransition className="space-y-7 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Help & Support</h1>
        <p className="text-sm text-slate-400 mt-1">Guides, setup checklist, and answers to common questions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card p-6 space-y-3">
          <BookOpen className="h-5 w-5 text-violet-300" />
          <h2 className="font-display text-base font-semibold text-white">Quick Backend Setup</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Copy <code className="text-cyan-300">.env.example</code> to <code className="text-cyan-300">.env</code>, add your PostgreSQL <code className="text-cyan-300">DATABASE_URL</code>, run <code className="text-cyan-300">npx prisma migrate dev</code>, seed templates with <code className="text-cyan-300">npm run prisma:seed</code>, and launch both servers.
          </p>
        </div>
        <div className="glass-card p-6 space-y-3">
          <Mail className="h-5 w-5 text-cyan-300" />
          <h2 className="font-display text-base font-semibold text-white">Contact Engineering</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Questions about deployment, custom templates, or campus placements? Reach out at <a href="mailto:hello@portify.app" className="text-violet-300 underline">hello@portify.app</a>.
          </p>
        </div>
      </div>

      <div className="glass-card p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-violet-300" /> Frequently Asked Questions
        </h2>
        <div className="divide-y divide-white/[0.06]">
          {FAQS.map((f) => (
            <div key={f.q} className="py-3.5 space-y-1">
              <h3 className="text-sm font-medium text-white">{f.q}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
