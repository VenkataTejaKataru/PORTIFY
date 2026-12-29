import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  PlusCircle,
  Sliders,
  Globe,
  Trash2,
  QrCode,
  Copy,
  Check,
  ExternalLink,
  Share2,
  Edit3,
} from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { DEMO_PORTFOLIO } from '../services/sampleData';

export function MyPortfoliosPage() {
  const { isAuthenticated, demoSession } = useAuth();
  const toast = useToast();
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shareTarget, setShareTarget] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadPortfolios = async () => {
    setLoading(true);
    if (isAuthenticated && !demoSession) {
      try {
        const res = await api.portfolios.list();
        setPortfolios(res.data.portfolios || []);
      } catch (err) {
        toast.error(err.message);
      }
    } else {
      const localSaved = JSON.parse(localStorage.getItem('portify_demo_portfolio') || 'null');
      setPortfolios([localSaved || DEMO_PORTFOLIO]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPortfolios();
  }, [isAuthenticated, demoSession]);

  const handlePublishToggle = async (p) => {
    if (demoSession || p.isDemo) {
      toast.info('Connect PostgreSQL & sign in to publish portfolios to a public URL.');
      return;
    }
    try {
      const res = await api.portfolios.publish(p.id, !p.isPublished);
      toast.success(res.message);
      loadPortfolios();
      if (res.data.portfolio.isPublished) setShareTarget(res.data.portfolio);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (p) => {
    if (demoSession || p.isDemo) {
      toast.info('Demo portfolio cannot be permanently deleted.');
      return;
    }
    if (!window.confirm(`Delete "${p.title}" permanently?`)) return;
    try {
      await api.portfolios.remove(p.id);
      toast.success('Portfolio deleted.');
      loadPortfolios();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const shareUrl = shareTarget ? `${window.location.origin}/p/${shareTarget.slug}` : '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Portfolio link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  return (
    <PageTransition className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">My Portfolios</h1>
          <p className="text-sm text-slate-400 mt-1">Manage drafts, publish custom links, generate QR codes, and launch your live editor.</p>
        </div>
        <Link to="/builder" className="btn-primary text-xs py-2.5 px-4">
          <PlusCircle className="h-4 w-4" /> New Portfolio
        </Link>
      </div>

      {loading ? (
        <div className="glass-card p-10 text-center text-sm text-slate-400">Loading portfolios...</div>
      ) : portfolios.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-4">
          <p className="text-slate-300">You haven’t created a portfolio yet.</p>
          <Link to="/builder" className="btn-primary text-xs">Build My First Portfolio</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {portfolios.map((p) => (
            <div key={p.id || p.slug} className="glass-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">{p.title}</h2>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">/p/{p.slug || 'draft'}</p>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
                      p.isDemo
                        ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/25'
                        : p.isPublished
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                          : 'bg-white/[0.06] text-slate-300 border-white/15'
                    }`}
                  >
                    {p.isDemo ? 'Demo Sandbox' : p.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <p>{p.fullName} — <span className="text-slate-400">{p.professionalTitle}</span></p>
                  <p className="text-slate-400">Template: <span className="text-violet-300">{p.templateSlug}</span></p>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-xl bg-white/[0.04] p-2">
                    <div className="font-semibold text-sm text-white">{p.projects?.length || 0}</div>
                    <div className="text-[10px] text-slate-400">Projects</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] p-2">
                    <div className="font-semibold text-sm text-white">{p.skills?.length || 0}</div>
                    <div className="text-[10px] text-slate-400">Skills</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] p-2">
                    <div className="font-semibold text-sm text-white">{p.isDemo ? '—' : p.viewCount || 0}</div>
                    <div className="text-[10px] text-slate-400">Views</div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-white/[0.07]">
                <div className="grid grid-cols-2 gap-2">
                  <Link to={`/editor${p.id && !p.isDemo ? `?id=${p.id}` : ''}`} className="btn-primary py-2 text-xs">
                    <Sliders className="h-3.5 w-3.5" /> Live Editor
                  </Link>
                  <Link to={`/builder${p.id && !p.isDemo ? `?id=${p.id}` : ''}`} className="btn-glass py-2 text-xs">
                    <Edit3 className="h-3.5 w-3.5" /> Edit Info
                  </Link>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button onClick={() => handlePublishToggle(p)} className="btn-ghost py-1.5 px-2.5 text-xs flex-1 border border-white/[0.08]">
                    <Globe className="h-3.5 w-3.5" /> {p.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button onClick={() => setShareTarget(p)} className="btn-ghost py-1.5 px-2.5 text-xs border border-white/[0.08]" title="Share & QR Code">
                    <QrCode className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDelete(p)} className="btn-ghost py-1.5 px-2.5 text-xs text-rose-300 hover:bg-rose-500/15 border border-white/[0.08]" title="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(shareTarget)}
        onClose={() => setShareTarget(null)}
        title="Share & QR Code"
        subtitle={shareTarget?.isDemo ? 'Preview QR generated locally (sign in & publish for a live public URL).' : 'Your portfolio is ready to share everywhere.'}
      >
        {shareTarget && (
          <div className="flex flex-col items-center gap-5">
            <div className="p-4 rounded-2xl bg-white shadow-xl">
              <QRCodeSVG value={shareUrl} size={180} level="M" />
            </div>

            <div className="w-full flex items-center gap-2">
              <input readOnly value={shareUrl} className="glass-input font-mono text-xs flex-1" />
              <button onClick={copyLink} className="btn-primary py-2.5 px-4 text-xs shrink-0">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 w-full">
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-glass text-xs py-2 px-4"
              >
                <Share2 className="h-3.5 w-3.5" /> LinkedIn
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out my new portfolio built with PORTIFY!')}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-glass text-xs py-2 px-4"
              >
                <Share2 className="h-3.5 w-3.5" /> X / Twitter
              </a>
              {!shareTarget.isDemo && shareTarget.isPublished && (
                <Link to={`/p/${shareTarget.slug}`} className="btn-glass text-xs py-2 px-4">
                  <ExternalLink className="h-3.5 w-3.5" /> Open Live
                </Link>
              )}
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
