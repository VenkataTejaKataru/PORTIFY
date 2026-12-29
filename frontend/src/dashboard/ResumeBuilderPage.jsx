import { useEffect, useState } from 'react';
import { Download, Printer, FileText, Sparkles } from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { DEMO_PORTFOLIO } from '../services/sampleData';

const RESUME_TEMPLATES = [
  { slug: 'ats-classic', name: 'ATS Classic', accent: '#1E293B' },
  { slug: 'modern-violet', name: 'Modern Violet', accent: '#6D28D9' },
  { slug: 'cyan-tech', name: 'Tech Cyan', accent: '#0E7490' },
  { slug: 'minimal-serif', name: 'Minimal Serif', accent: '#0F172A' },
];

export function ResumeBuilderPage() {
  const { isAuthenticated, demoSession } = useAuth();
  const toast = useToast();
  const [portfolios, setPortfolios] = useState([]);
  const [templateSlug, setTemplateSlug] = useState('ats-classic');
  const [exporting, setExporting] = useState(false);

  const [resume, setResume] = useState(() => ({
    fullName: DEMO_PORTFOLIO.fullName,
    professionalTitle: DEMO_PORTFOLIO.professionalTitle,
    email: DEMO_PORTFOLIO.email,
    phone: DEMO_PORTFOLIO.phone,
    location: DEMO_PORTFOLIO.location,
    linkedinUrl: DEMO_PORTFOLIO.linkedinUrl,
    githubUrl: DEMO_PORTFOLIO.githubUrl,
    summary: DEMO_PORTFOLIO.aboutMe.split('\n')[0],
    skills: DEMO_PORTFOLIO.skills,
    experiences: DEMO_PORTFOLIO.experiences,
    projects: DEMO_PORTFOLIO.projects,
    education: DEMO_PORTFOLIO.education,
    certifications: DEMO_PORTFOLIO.certifications,
    achievements: DEMO_PORTFOLIO.achievements,
  }));

  useEffect(() => {
    if (isAuthenticated && !demoSession) {
      api.portfolios.list().then((res) => {
        const list = res.data.portfolios || [];
        setPortfolios(list);
        if (list[0]) applyPortfolio(list[0]);
      }).catch(() => {});
    }
  }, [isAuthenticated, demoSession]);

  const applyPortfolio = (p) => {
    setResume({
      fullName: p.fullName || '',
      professionalTitle: p.professionalTitle || '',
      email: p.email || '',
      phone: p.phone || '',
      location: p.location || '',
      linkedinUrl: p.linkedinUrl || '',
      githubUrl: p.githubUrl || '',
      summary: (p.aboutMe || '').split('\n')[0],
      skills: p.skills || [],
      experiences: p.experiences || [],
      projects: p.projects || [],
      education: p.education || [],
      certifications: p.certifications || [],
      achievements: p.achievements || [],
    });
  };

  const handleBackendPdfExport = async () => {
    if (demoSession || !isAuthenticated) {
      toast.info('Using browser Print-to-PDF in Demo Mode. Sign in with backend running for server-generated PDFKit exports.');
      window.print();
      return;
    }
    setExporting(true);
    try {
      const blob = await api.resumes.exportPdf({ templateSlug, contentJson: resume });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(resume.fullName || 'PORTIFY_Resume').replace(/\s+/g, '_')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('ATS PDF Resume downloaded!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting(false);
    }
  };

  const activeAccent = RESUME_TEMPLATES.find((t) => t.slug === templateSlug)?.accent || '#1E293B';

  return (
    <PageTransition className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Resume Builder</h1>
          <p className="text-sm text-slate-400 mt-1">Reuse any portfolio to generate clean, ATS-friendly PDF resumes.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => window.print()} className="btn-glass py-2 px-4 text-xs">
            <Printer className="h-3.5 w-3.5" /> Print Preview
          </button>
          <button onClick={handleBackendPdfExport} disabled={exporting} className="btn-primary py-2 px-4 text-xs">
            <Download className="h-3.5 w-3.5" /> {exporting ? 'Generating PDF...' : 'Export PDF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Controls */}
        <aside className="no-print xl:col-span-4 space-y-5">
          <div className="glass-card p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-violet-300" /> Resume Template
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {RESUME_TEMPLATES.map((t) => (
                <button
                  key={t.slug}
                  onClick={() => setTemplateSlug(t.slug)}
                  className={`p-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-colors ${
                    templateSlug === t.slug
                      ? 'bg-violet-500/20 border-violet-400/50 text-white'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.07]'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full shrink-0" style={{ background: t.accent }} />
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {portfolios.length > 0 && (
            <div className="glass-card p-5 space-y-2.5">
              <label className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> Import from Portfolio
              </label>
              <select
                onChange={(e) => {
                  const found = portfolios.find((p) => p.id === e.target.value);
                  if (found) applyPortfolio(found);
                }}
                className="glass-select text-xs py-2 bg-[#0F1525]"
              >
                {portfolios.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          )}

          <div className="glass-card p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Edit Resume Details</h2>
            <input value={resume.fullName} onChange={(e) => setResume((r) => ({ ...r, fullName: e.target.value }))} placeholder="Full Name" className="glass-input text-xs py-2" />
            <input value={resume.professionalTitle} onChange={(e) => setResume((r) => ({ ...r, professionalTitle: e.target.value }))} placeholder="Title" className="glass-input text-xs py-2" />
            <div className="grid grid-cols-2 gap-2">
              <input value={resume.email} onChange={(e) => setResume((r) => ({ ...r, email: e.target.value }))} placeholder="Email" className="glass-input text-xs py-2" />
              <input value={resume.phone} onChange={(e) => setResume((r) => ({ ...r, phone: e.target.value }))} placeholder="Phone" className="glass-input text-xs py-2" />
            </div>
            <input value={resume.location} onChange={(e) => setResume((r) => ({ ...r, location: e.target.value }))} placeholder="Location" className="glass-input text-xs py-2" />
            <textarea rows={4} value={resume.summary} onChange={(e) => setResume((r) => ({ ...r, summary: e.target.value }))} placeholder="Professional summary..." className="glass-input text-xs py-2" />
          </div>
        </aside>

        {/* Live Print-Ready Sheet */}
        <section className="xl:col-span-8 flex justify-center">
          <div className="resume-print-sheet w-full max-w-[780px] bg-white text-slate-900 rounded-2xl shadow-2xl p-8 sm:p-10 space-y-5 font-sans">
            <header className="space-y-1">
              <h2 className={`text-3xl font-bold tracking-tight ${templateSlug === 'minimal-serif' ? 'font-serif' : 'font-display'}`}>
                {resume.fullName || 'Your Name'}
              </h2>
              <p className="text-sm font-semibold" style={{ color: activeAccent }}>{resume.professionalTitle}</p>
              <p className="text-xs text-slate-500">
                {[resume.email, resume.phone, resume.location, resume.linkedinUrl, resume.githubUrl].filter(Boolean).join('  •  ')}
              </p>
            </header>

            {resume.summary && (
              <section>
                <h3 className="text-[11px] font-bold uppercase tracking-widest pb-1 border-b-2 mb-2" style={{ color: activeAccent, borderColor: activeAccent }}>
                  Professional Summary
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{resume.summary}</p>
              </section>
            )}

            {resume.skills?.length > 0 && (
              <section>
                <h3 className="text-[11px] font-bold uppercase tracking-widest pb-1 border-b-2 mb-2" style={{ color: activeAccent, borderColor: activeAccent }}>
                  Skills
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{resume.skills.map((s) => s.name).join(' • ')}</p>
              </section>
            )}

            {resume.experiences?.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-widest pb-1 border-b-2" style={{ color: activeAccent, borderColor: activeAccent }}>
                  Experience
                </h3>
                {resume.experiences.map((exp, i) => (
                  <div key={i} className="space-y-0.5">
                    <div className="flex justify-between text-xs font-bold text-slate-900">
                      <span>{exp.jobTitle} — {exp.company}</span>
                      <span className="font-normal text-slate-500">{exp.duration}</span>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{exp.responsibilities}</p>
                  </div>
                ))}
              </section>
            )}

            {resume.projects?.length > 0 && (
              <section className="space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-widest pb-1 border-b-2" style={{ color: activeAccent, borderColor: activeAccent }}>
                  Projects
                </h3>
                {resume.projects.map((p, i) => (
                  <div key={i}>
                    <div className="text-xs font-bold text-slate-900">{p.name} <span className="font-normal text-slate-500">({(p.technologies || []).join(', ')})</span></div>
                    <p className="text-xs text-slate-700 leading-relaxed">{p.description}</p>
                  </div>
                ))}
              </section>
            )}

            {resume.education?.length > 0 && (
              <section className="space-y-1.5">
                <h3 className="text-[11px] font-bold uppercase tracking-widest pb-1 border-b-2" style={{ color: activeAccent, borderColor: activeAccent }}>
                  Education
                </h3>
                {resume.education.map((edu, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{edu.degree}</span> — {edu.college}
                      {edu.cgpa ? ` (CGPA: ${edu.cgpa})` : ''}
                    </div>
                    <span className="text-slate-500">{edu.graduationYear}</span>
                  </div>
                ))}
              </section>
            )}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
