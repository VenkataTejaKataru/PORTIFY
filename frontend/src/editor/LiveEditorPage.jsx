import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Save,
  Globe,
  Sparkles,
  Palette,
  LayoutTemplate,
  Eye,
  EyeOff,
  Type,
  Monitor,
  Smartphone,
  QrCode,
  ArrowUp,
  ArrowDown,
  Upload,
  Wand2,
  ArrowLeft,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { DEMO_PORTFOLIO, DEFAULT_SECTION_ORDER, TEMPLATE_CATALOG } from '../services/sampleData';

const ACCENTS = ['#8B5CF6', '#06B6D4', '#3B82F6', '#EC4899', '#10B981', '#F59E0B', '#C084FC', '#F43F5E'];
const FONTS = ['Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Instrument Serif', 'JetBrains Mono'];
const AI_TASKS = [
  { id: 'about_me', label: 'Generate About Me' },
  { id: 'headline', label: 'Generate Headlines' },
  { id: 'professional_summary', label: 'Professional Summary' },
  { id: 'improve_project', label: 'Improve Project Copy' },
  { id: 'rewrite_experience', label: 'Rewrite Experience' },
  { id: 'suggest_skills', label: 'Suggest Relevant Skills' },
  { id: 'fix_grammar', label: 'Fix Grammar & Polish' },
  { id: 'portfolio_review', label: 'Critique Portfolio' },
];

export function LiveEditorPage() {
  const [params] = useSearchParams();
  const portfolioId = params.get('id');
  const initialTemplate = params.get('template');
  const { isAuthenticated, demoSession } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('design');
  const [viewport, setViewport] = useState('desktop');
  const [saving, setSaving] = useState(false);
  const [publishModal, setPublishModal] = useState(false);
  const [aiTask, setAiTask] = useState('about_me');
  const [aiInput, setAiInput] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [slugInput, setSlugInput] = useState('');

  const [portfolio, setPortfolio] = useState(() => {
    const base =
      demoSession || !isAuthenticated
        ? JSON.parse(localStorage.getItem('portify_demo_portfolio') || 'null') || { ...DEMO_PORTFOLIO }
        : { ...DEMO_PORTFOLIO };
    if (initialTemplate) base.templateSlug = initialTemplate;
    return base;
  });

  useEffect(() => {
    if (!portfolioId || !isAuthenticated || demoSession) {
      setSlugInput(portfolio.slug || '');
      return;
    }
    api.portfolios
      .get(portfolioId)
      .then((res) => {
        const p = res.data.portfolio;
        if (initialTemplate) p.templateSlug = initialTemplate;
        setPortfolio(p);
        setSlugInput(p.slug || '');
      })
      .catch((err) => toast.error(err.message));
  }, [portfolioId, isAuthenticated, demoSession, initialTemplate]);

  const updateTheme = (key, value) => {
    setPortfolio((prev) => ({
      ...prev,
      themeConfig: { ...(prev.themeConfig || {}), [key]: value },
    }));
  };

  const toggleSection = (sec) => {
    setPortfolio((prev) => {
      const hidden = new Set(prev.hiddenSections || []);
      if (hidden.has(sec)) hidden.delete(sec);
      else hidden.add(sec);
      return { ...prev, hiddenSections: Array.from(hidden) };
    });
  };

  const moveSection = (idx, dir) => {
    setPortfolio((prev) => {
      const order = [...(prev.sectionOrder?.length ? prev.sectionOrder : DEFAULT_SECTION_ORDER)];
      const next = idx + dir;
      if (next < 0 || next >= order.length) return prev;
      [order[idx], order[next]] = [order[next], order[idx]];
      return { ...prev, sectionOrder: order };
    });
  };

  const handleUploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (demoSession || !isAuthenticated) {
      toast.info('Image upload to Cloudinary requires signing in with backend configured.');
      return;
    }
    try {
      const res = await api.integrations.uploadImage(file);
      setPortfolio((prev) => ({ ...prev, profileImageUrl: res.data.url }));
      toast.success('Profile image uploaded!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSave = async () => {
    if (demoSession || !isAuthenticated || portfolio.isDemo) {
      localStorage.setItem('portify_demo_portfolio', JSON.stringify(portfolio));
      toast.success('Saved locally in Demo Sandbox!');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...portfolio, slug: slugInput || portfolio.slug };
      const res = portfolio.id
        ? await api.portfolios.update(portfolio.id, payload)
        : await api.portfolios.create(payload);
      setPortfolio(res.data.portfolio);
      toast.success('Changes saved to PostgreSQL!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (demoSession || !isAuthenticated || portfolio.isDemo) {
      toast.info('Sign in with PostgreSQL connected to publish to a live public URL.');
      return;
    }
    try {
      await handleSave();
      const res = await api.portfolios.publish(portfolio.id, !portfolio.isPublished);
      setPortfolio(res.data.portfolio);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const runAi = async () => {
    if (demoSession || !isAuthenticated) {
      toast.info('Configure OPENAI_API_KEY or GEMINI_API_KEY in backend .env and sign in to run live AI.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.ai.generate({
        task: aiTask,
        title: portfolio.professionalTitle,
        name: portfolio.fullName,
        skills: (portfolio.skills || []).map((s) => s.name).join(', '),
        input: aiInput || portfolio.aboutMe,
      });
      setAiOutput(res.data.text);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiOutput = () => {
    if (!aiOutput) return;
    if (aiTask === 'headline') {
      const firstLine = aiOutput.split('\n').map((l) => l.trim()).find(Boolean) || aiOutput;
      setPortfolio((p) => ({ ...p, headline: firstLine }));
    } else if (aiTask === 'about_me' || aiTask === 'professional_summary' || aiTask === 'fix_grammar') {
      setPortfolio((p) => ({ ...p, aboutMe: aiOutput }));
    }
    toast.success('Applied AI copy to live preview!');
  };

  const sections = portfolio.sectionOrder?.length ? portfolio.sectionOrder : DEFAULT_SECTION_ORDER;
  const hiddenSet = new Set(portfolio.hiddenSections || []);
  const publicUrl = `${window.location.origin}/p/${portfolio.slug || 'demo'}`;

  return (
    <div className="h-[calc(100vh-5rem)] flex flex-col gap-3">
      {/* Top Toolbar */}
      <div className="glass-panel-strong rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/portfolios" className="btn-ghost p-2 text-xs">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-sm text-white">{portfolio.title || 'Live Editor'}</span>
              {(demoSession || portfolio.isDemo) && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/25 text-cyan-200">
                  Demo Sandbox
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 font-mono">{portfolio.templateSlug}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] p-1 border border-white/[0.08]">
          <button
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded-lg ${viewport === 'desktop' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Desktop preview"
          >
            <Monitor className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded-lg ${viewport === 'mobile' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Mobile preview"
          >
            <Smartphone className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setPublishModal(true)} className="btn-glass py-1.5 px-3 text-xs">
            <QrCode className="h-3.5 w-3.5" /> Share / QR
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-glass py-1.5 px-3.5 text-xs">
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={handlePublish} className="btn-primary py-1.5 px-3.5 text-xs">
            <Globe className="h-3.5 w-3.5" /> {portfolio.isPublished ? 'Unpublish' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Split-Screen Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT: Editing Controls */}
        <aside className="lg:col-span-4 glass-panel-strong rounded-2xl flex flex-col overflow-hidden">
          <div className="grid grid-cols-4 border-b border-white/[0.08] p-1.5 gap-1">
            {[
              { id: 'design', label: 'Design', icon: Palette },
              { id: 'templates', label: 'Templates', icon: LayoutTemplate },
              { id: 'sections', label: 'Sections', icon: Eye },
              { id: 'ai', label: 'AI Studio', icon: Sparkles },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center gap-1 py-2 rounded-xl text-[10px] font-medium transition-colors ${
                  tab === id ? 'bg-violet-500/20 text-white border border-violet-400/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* DESIGN TAB */}
            {tab === 'design' && (
              <>
                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-white">Identity Quick Edit</label>
                  <input value={portfolio.fullName || ''} onChange={(e) => setPortfolio((p) => ({ ...p, fullName: e.target.value }))} placeholder="Full Name" className="glass-input text-xs py-2" />
                  <input value={portfolio.professionalTitle || ''} onChange={(e) => setPortfolio((p) => ({ ...p, professionalTitle: e.target.value }))} placeholder="Professional Title" className="glass-input text-xs py-2" />
                  <input value={portfolio.headline || ''} onChange={(e) => setPortfolio((p) => ({ ...p, headline: e.target.value }))} placeholder="Tagline / Headline" className="glass-input text-xs py-2" />
                  <textarea rows={3} value={portfolio.aboutMe || ''} onChange={(e) => setPortfolio((p) => ({ ...p, aboutMe: e.target.value }))} placeholder="About me..." className="glass-input text-xs py-2" />
                  <label className="btn-glass w-full py-2 text-xs cursor-pointer">
                    <Upload className="h-3.5 w-3.5" /> Upload Profile Photo (Cloudinary)
                    <input type="file" accept="image/*" onChange={handleUploadAvatar} className="hidden" />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5 text-violet-300" /> Accent Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ACCENTS.map((c) => (
                      <button
                        key={c}
                        onClick={() => updateTheme('accentColor', c)}
                        className={`h-8 w-8 rounded-xl border-2 transition-transform hover:scale-110 ${
                          portfolio.themeConfig?.accentColor === c ? 'border-white scale-110' : 'border-transparent'
                        }`}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Type className="h-3.5 w-3.5 text-cyan-300" /> Typography
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {FONTS.map((f) => (
                      <button
                        key={f}
                        onClick={() => updateTheme('fontFamily', f)}
                        className={`px-3 py-2 rounded-xl text-xs text-left border transition-colors ${
                          portfolio.themeConfig?.fontFamily === f
                            ? 'bg-violet-500/20 border-violet-400/40 text-white'
                            : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.07]'
                        }`}
                        style={{ fontFamily: f }}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-white">Custom URL Slug</label>
                  <input value={slugInput} onChange={(e) => setSlugInput(e.target.value)} placeholder="your-custom-slug" className="glass-input font-mono text-xs py-2" />
                </div>
              </>
            )}

            {/* TEMPLATES TAB */}
            {tab === 'templates' && (
              <div className="space-y-2.5">
                {TEMPLATE_CATALOG.map((tpl) => {
                  const active = portfolio.templateSlug === tpl.slug;
                  return (
                    <button
                      key={tpl.slug}
                      onClick={() => setPortfolio((p) => ({ ...p, templateSlug: tpl.slug, themeConfig: { ...(p.themeConfig || {}), accentColor: tpl.accentColor } }))}
                      className={`w-full text-left rounded-2xl p-3.5 border transition-all ${
                        active
                          ? 'bg-violet-500/20 border-violet-400/50 text-white'
                          : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs">{tpl.name}</span>
                        <span className="h-3 w-3 rounded-full" style={{ background: tpl.accentColor }} />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{tpl.category} · {tpl.previewTheme}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* SECTIONS TAB */}
            {tab === 'sections' && (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-400 mb-3">Toggle visibility or reorder sections across your portfolio.</p>
                {sections.map((sec, i) => {
                  const isHidden = hiddenSet.has(sec);
                  return (
                    <div key={sec} className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
                      <span className={`text-xs capitalize font-medium ${isHidden ? 'text-slate-500 line-through' : 'text-white'}`}>{sec}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => moveSection(i, -1)} className="p-1 text-slate-400 hover:text-white"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button onClick={() => moveSection(i, 1)} className="p-1 text-slate-400 hover:text-white"><ArrowDown className="h-3.5 w-3.5" /></button>
                        <button onClick={() => toggleSection(sec)} className="p-1 text-slate-300 hover:text-violet-300">
                          {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* AI STUDIO TAB */}
            {tab === 'ai' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-3 text-[11px] text-violet-100">
                  All AI requests run securely on the Express server — API keys are never exposed in the frontend.
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Assistant Task</label>
                  <select value={aiTask} onChange={(e) => setAiTask(e.target.value)} className="glass-select text-xs py-2 bg-[#0F1525]">
                    {AI_TASKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Notes or Draft (optional)</label>
                  <textarea
                    rows={4}
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Add context, rough bullets, or paste text to refine..."
                    className="glass-input text-xs"
                  />
                </div>
                <button onClick={runAi} disabled={aiLoading} className="btn-primary w-full py-2.5 text-xs">
                  <Wand2 className="h-3.5 w-3.5" /> {aiLoading ? 'Generating...' : 'Generate with AI'}
                </button>
                {aiOutput && (
                  <div className="space-y-2.5">
                    <textarea rows={6} value={aiOutput} onChange={(e) => setAiOutput(e.target.value)} className="glass-input text-xs" />
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={runAi} className="btn-glass py-2 text-xs">Regenerate</button>
                      <button onClick={applyAiOutput} className="btn-primary py-2 text-xs">Apply to Portfolio</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT: Live Preview */}
        <section className="lg:col-span-8 glass-panel-strong rounded-2xl p-3 flex flex-col items-center overflow-hidden">
          <div
            className={`flex-1 w-full overflow-y-auto rounded-xl border border-white/10 transition-all duration-300 ${
              viewport === 'mobile' ? 'max-w-[390px] shadow-2xl' : 'w-full'
            }`}
          >
            <TemplateRenderer templateSlug={portfolio.templateSlug} portfolio={portfolio} />
          </div>
        </section>
      </div>

      <Modal open={publishModal} onClose={() => setPublishModal(false)} title="Share & QR Code" subtitle="Scan or copy your portfolio link">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 rounded-2xl bg-white">
            <QRCodeSVG value={publicUrl} size={180} />
          </div>
          <input readOnly value={publicUrl} className="glass-input font-mono text-xs text-center" />
          <p className="text-[11px] text-slate-400 text-center">
            {portfolio.isDemo
              ? 'Demo preview URL. Sign in with PostgreSQL connected to publish a real public portfolio.'
              : portfolio.isPublished
                ? 'Your portfolio is live and publicly accessible without logging in.'
                : 'Click "Publish" in the editor toolbar to make this link live.'}
          </p>
        </div>
      </Modal>
    </div>
  );
}
