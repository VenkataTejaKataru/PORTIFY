import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  GraduationCap,
  Code2,
  Briefcase,
  FolderGit2,
  Award,
  Trophy,
  Share2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Save,
  Sparkles,
  Github,
  Check,
  Sliders,
} from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { api } from '../services/api';
import { DEMO_PORTFOLIO, EMPTY_PORTFOLIO } from '../services/sampleData';

const STEPS = [
  { key: 'personal', label: 'Personal', icon: User },
  { key: 'education', label: 'Education', icon: GraduationCap },
  { key: 'skills', label: 'Skills', icon: Code2 },
  { key: 'experience', label: 'Experience', icon: Briefcase },
  { key: 'projects', label: 'Projects', icon: FolderGit2 },
  { key: 'certifications', label: 'Certifications', icon: Award },
  { key: 'achievements', label: 'Achievements', icon: Trophy },
  { key: 'social', label: 'Socials', icon: Share2 },
];

export function PortfolioBuilderPage() {
  const [params] = useSearchParams();
  const editingId = params.get('id');
  const { isAuthenticated, demoSession, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => {
    if (demoSession || !isAuthenticated) {
      const saved = localStorage.getItem('portify_demo_portfolio');
      return saved ? JSON.parse(saved) : { ...DEMO_PORTFOLIO };
    }
    return { ...EMPTY_PORTFOLIO, fullName: user?.fullName || '', email: user?.email || '' };
  });
  const [saveState, setSaveState] = useState('idle');
  const [githubUser, setGithubUser] = useState('');
  const [importingGh, setImportingGh] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const debouncedForm = useDebounce(form, 1500);

  useEffect(() => {
    if (!editingId || !isAuthenticated || demoSession) return;
    api.portfolios
      .get(editingId)
      .then((res) => setForm(res.data.portfolio))
      .catch((err) => toast.error(err.message));
  }, [editingId, isAuthenticated, demoSession]);

  // Autosave
  useEffect(() => {
    if (demoSession || !isAuthenticated) {
      localStorage.setItem('portify_demo_portfolio', JSON.stringify(debouncedForm));
      setSaveState('saved-local');
      return;
    }
    if (!debouncedForm.id) return;
    setSaveState('saving');
    api.portfolios
      .update(debouncedForm.id, debouncedForm)
      .then(() => setSaveState('saved'))
      .catch(() => setSaveState('idle'));
  }, [debouncedForm, demoSession, isAuthenticated]);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const addItem = (listKey, item) =>
    setForm((prev) => ({ ...prev, [listKey]: [...(prev[listKey] || []), item] }));

  const updateItem = (listKey, idx, key, value) =>
    setForm((prev) => ({
      ...prev,
      [listKey]: prev[listKey].map((it, i) => (i === idx ? { ...it, [key]: value } : it)),
    }));

  const removeItem = (listKey, idx) =>
    setForm((prev) => ({ ...prev, [listKey]: prev[listKey].filter((_, i) => i !== idx) }));

  const handleImportGitHub = async () => {
    if (!githubUser.trim()) return toast.error('Enter a GitHub username first.');
    setImportingGh(true);
    try {
      const res = await api.integrations.github(githubUser.trim());
      const { profile, repositories } = res.data;
      setForm((prev) => ({
        ...prev,
        githubUrl: prev.githubUrl || profile.githubUrl,
        profileImageUrl: prev.profileImageUrl || profile.avatarUrl,
        location: prev.location || profile.location,
        projects: [
          ...(prev.projects || []),
          ...repositories.slice(0, 4).map((r) => ({
            name: r.name,
            description: r.description,
            technologies: r.technologies,
            githubUrl: r.githubUrl,
            liveDemoUrl: r.liveDemoUrl,
            featured: true,
          })),
        ],
      }));
      toast.success(`Imported ${Math.min(repositories.length, 4)} repositories from @${profile.username}!`);
    } catch (err) {
      toast.error(err.message || 'GitHub import failed');
    } finally {
      setImportingGh(false);
    }
  };

  const handleAiGenerate = async (task, input = '', targetKey = 'aboutMe') => {
    if (demoSession || !isAuthenticated) {
      toast.info('Sign in with your backend + AI API key in .env to run live AI generation.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.ai.generate({
        task,
        title: form.professionalTitle,
        name: form.fullName,
        skills: (form.skills || []).map((s) => s.name).join(', '),
        input,
      });
      updateField(targetKey, res.data.text);
      toast.success('AI content generated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async (openEditor = false) => {
    if (!form.fullName?.trim() || !form.professionalTitle?.trim() || !form.email?.trim()) {
      setStep(0);
      return toast.error('Full Name, Professional Title, and Email are required.');
    }

    if (demoSession || !isAuthenticated) {
      localStorage.setItem('portify_demo_portfolio', JSON.stringify(form));
      toast.success('Saved locally in Demo Sandbox!');
      if (openEditor) navigate('/editor');
      return;
    }

    setSaveState('saving');
    try {
      const res = form.id
        ? await api.portfolios.update(form.id, form)
        : await api.portfolios.create(form);
      setForm(res.data.portfolio);
      setSaveState('saved');
      toast.success('Portfolio saved to PostgreSQL!');
      if (openEditor) navigate(`/editor?id=${res.data.portfolio.id}`);
    } catch (err) {
      setSaveState('idle');
      toast.error(err.message);
    }
  };

  const progress = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <PageTransition className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Portfolio Builder</h1>
          <p className="text-sm text-slate-400 mt-0.5">Step {step + 1} of {STEPS.length} — {STEPS[step].label}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            {saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? <><Check className="h-3.5 w-3.5 text-emerald-400" /> Autosaved</> : saveState === 'saved-local' ? 'Autosaved locally' : ''}
          </span>
          <button onClick={() => handleSave(false)} className="btn-glass py-2 px-4 text-xs">
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button onClick={() => handleSave(true)} className="btn-primary py-2 px-4 text-xs">
            <Sliders className="h-3.5 w-3.5" /> Open Live Editor
          </button>
        </div>
      </div>

      {/* Progress & Step Pills */}
      <div className="glass-card p-4 space-y-3">
        <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            className="h-full bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {STEPS.map(({ key, label, icon: Icon }, i) => (
            <button
              key={key}
              onClick={() => setStep(i)}
              className={`shrink-0 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-all border ${
                i === step
                  ? 'bg-violet-500/20 border-violet-400/40 text-white'
                  : i < step
                    ? 'bg-emerald-500/10 border-emerald-400/20 text-emerald-200'
                    : 'bg-white/[0.03] border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Step Body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.22 }}
          className="glass-card p-6 sm:p-8 space-y-5"
        >
          {/* STEP 1: PERSONAL */}
          {step === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Portfolio Name</label>
                <input value={form.title || ''} onChange={(e) => updateField('title', e.target.value)} className="glass-input" placeholder="Software Engineer Portfolio 2026" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Full Name *</label>
                <input value={form.fullName || ''} onChange={(e) => updateField('fullName', e.target.value)} className="glass-input" placeholder="Aarav Mehta" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Professional Title *</label>
                <input value={form.professionalTitle || ''} onChange={(e) => updateField('professionalTitle', e.target.value)} className="glass-input" placeholder="Full-Stack Software Engineer" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Email *</label>
                <input type="email" value={form.email || ''} onChange={(e) => updateField('email', e.target.value)} className="glass-input" placeholder="you@domain.com" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Phone</label>
                <input value={form.phone || ''} onChange={(e) => updateField('phone', e.target.value)} className="glass-input" placeholder="+91 98765 43210" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Location</label>
                <input value={form.location || ''} onChange={(e) => updateField('location', e.target.value)} className="glass-input" placeholder="Bengaluru, India" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Profile Photo URL</label>
                <input value={form.profileImageUrl || ''} onChange={(e) => updateField('profileImageUrl', e.target.value)} className="glass-input" placeholder="https://..." />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">Headline</label>
                  <button type="button" onClick={() => handleAiGenerate('headline', form.headline, 'headline')} disabled={aiLoading} className="text-[11px] text-violet-300 hover:text-white inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> {aiLoading ? 'Generating...' : 'AI Suggest'}
                  </button>
                </div>
                <input value={form.headline || ''} onChange={(e) => updateField('headline', e.target.value)} className="glass-input" placeholder="Building resilient cloud platforms and refined UX." />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">About Me</label>
                  <button type="button" onClick={() => handleAiGenerate('about_me', form.aboutMe, 'aboutMe')} disabled={aiLoading} className="text-[11px] text-violet-300 hover:text-white inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> {aiLoading ? 'Generating...' : 'Generate with AI'}
                  </button>
                </div>
                <textarea rows={5} value={form.aboutMe || ''} onChange={(e) => updateField('aboutMe', e.target.value)} className="glass-input resize-y" placeholder="Share your story, engineering focus, and impact..." />
              </div>
            </div>
          )}

          {/* STEP 2: EDUCATION */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">Education</h2>
                <button type="button" onClick={() => addItem('education', { degree: '', college: '', university: '', graduationYear: '', cgpa: '', achievements: '' })} className="btn-glass py-1.5 px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Education
                </button>
              </div>
              {(form.education || []).map((edu, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <div className="flex justify-end">
                    <button onClick={() => removeItem('education', i)} className="text-xs text-rose-300 hover:text-rose-200 inline-flex items-center gap-1"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input placeholder="Degree (e.g., B.Tech in CSE)" value={edu.degree} onChange={(e) => updateItem('education', i, 'degree', e.target.value)} className="glass-input" />
                    <input placeholder="College" value={edu.college} onChange={(e) => updateItem('education', i, 'college', e.target.value)} className="glass-input" />
                    <input placeholder="University" value={edu.university || ''} onChange={(e) => updateItem('education', i, 'university', e.target.value)} className="glass-input" />
                    <input placeholder="Graduation Year" value={edu.graduationYear} onChange={(e) => updateItem('education', i, 'graduationYear', e.target.value)} className="glass-input" />
                    <input placeholder="CGPA / Grade" value={edu.cgpa || ''} onChange={(e) => updateItem('education', i, 'cgpa', e.target.value)} className="glass-input" />
                    <input placeholder="Academic Achievements" value={edu.achievements || ''} onChange={(e) => updateItem('education', i, 'achievements', e.target.value)} className="glass-input" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 3: SKILLS */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">Skills</h2>
                <button type="button" onClick={() => addItem('skills', { name: '', category: 'TECHNICAL', proficiency: 85 })} className="btn-glass py-1.5 px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Skill
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(form.skills || []).map((skill, i) => (
                  <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 flex items-center gap-2">
                    <input placeholder="Skill name" value={skill.name} onChange={(e) => updateItem('skills', i, 'name', e.target.value)} className="glass-input py-2 text-xs flex-1" />
                    <select value={skill.category} onChange={(e) => updateItem('skills', i, 'category', e.target.value)} className="glass-select py-2 text-xs w-32 bg-[#0F1525]">
                      {['LANGUAGE', 'FRAMEWORK', 'DATABASE', 'TOOL', 'TECHNICAL', 'SOFT'].map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <input type="number" min={1} max={100} value={skill.proficiency || 80} onChange={(e) => updateItem('skills', i, 'proficiency', Number(e.target.value))} className="glass-input py-2 text-xs w-16 text-center" />
                    <button onClick={() => removeItem('skills', i)} className="p-2 text-slate-400 hover:text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: EXPERIENCE */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">Experience & Internships</h2>
                <button type="button" onClick={() => addItem('experiences', { company: '', jobTitle: '', employmentType: 'FULL_TIME', duration: '', location: '', responsibilities: '', isInternship: false })} className="btn-glass py-1.5 px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Role
                </button>
              </div>
              {(form.experiences || []).map((exp, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                      <input type="checkbox" checked={Boolean(exp.isInternship)} onChange={(e) => updateItem('experiences', i, 'isInternship', e.target.checked)} />
                      Internship role
                    </label>
                    <button onClick={() => removeItem('experiences', i)} className="text-xs text-rose-300 inline-flex items-center gap-1"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input placeholder="Company" value={exp.company} onChange={(e) => updateItem('experiences', i, 'company', e.target.value)} className="glass-input" />
                    <input placeholder="Job Title" value={exp.jobTitle} onChange={(e) => updateItem('experiences', i, 'jobTitle', e.target.value)} className="glass-input" />
                    <select value={exp.employmentType} onChange={(e) => updateItem('experiences', i, 'employmentType', e.target.value)} className="glass-select bg-[#0F1525]">
                      {['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE'].map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                    </select>
                    <input placeholder="Duration (e.g., 2024 – Present)" value={exp.duration} onChange={(e) => updateItem('experiences', i, 'duration', e.target.value)} className="glass-input" />
                  </div>
                  <textarea rows={3} placeholder="Key responsibilities & outcomes..." value={exp.responsibilities} onChange={(e) => updateItem('experiences', i, 'responsibilities', e.target.value)} className="glass-input" />
                </div>
              ))}
            </div>
          )}

          {/* STEP 5: PROJECTS + GITHUB IMPORT */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/5 p-4 flex flex-wrap items-center gap-3">
                <Github className="h-5 w-5 text-cyan-300 shrink-0" />
                <input
                  value={githubUser}
                  onChange={(e) => setGithubUser(e.target.value)}
                  placeholder="GitHub username (e.g., torvalds)"
                  className="glass-input py-2 text-xs flex-1 min-w-[180px]"
                />
                <button type="button" onClick={handleImportGitHub} disabled={importingGh} className="btn-glass py-2 px-4 text-xs">
                  {importingGh ? 'Importing...' : 'Import Top Repos'}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">Projects</h2>
                <button type="button" onClick={() => addItem('projects', { name: '', description: '', technologies: [], githubUrl: '', liveDemoUrl: '', featured: false })} className="btn-glass py-1.5 px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Project
                </button>
              </div>

              {(form.projects || []).map((proj, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <div className="flex justify-end">
                    <button onClick={() => removeItem('projects', i)} className="text-xs text-rose-300 inline-flex items-center gap-1"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input placeholder="Project Name" value={proj.name} onChange={(e) => updateItem('projects', i, 'name', e.target.value)} className="glass-input" />
                    <input
                      placeholder="Technologies (comma separated)"
                      value={(proj.technologies || []).join(', ')}
                      onChange={(e) => updateItem('projects', i, 'technologies', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
                      className="glass-input"
                    />
                    <input placeholder="GitHub URL" value={proj.githubUrl || ''} onChange={(e) => updateItem('projects', i, 'githubUrl', e.target.value)} className="glass-input" />
                    <input placeholder="Live Demo URL" value={proj.liveDemoUrl || ''} onChange={(e) => updateItem('projects', i, 'liveDemoUrl', e.target.value)} className="glass-input" />
                  </div>
                  <textarea rows={3} placeholder="Project description & impact..." value={proj.description} onChange={(e) => updateItem('projects', i, 'description', e.target.value)} className="glass-input" />
                </div>
              ))}
            </div>
          )}

          {/* STEP 6: CERTIFICATIONS */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">Certifications</h2>
                <button type="button" onClick={() => addItem('certifications', { name: '', issuingOrganization: '', date: '', credentialUrl: '' })} className="btn-glass py-1.5 px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Certification
                </button>
              </div>
              {(form.certifications || []).map((cert, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 grid grid-cols-1 md:grid-cols-2 gap-3 relative">
                  <input placeholder="Certification Name" value={cert.name} onChange={(e) => updateItem('certifications', i, 'name', e.target.value)} className="glass-input" />
                  <input placeholder="Issuing Organization" value={cert.issuingOrganization} onChange={(e) => updateItem('certifications', i, 'issuingOrganization', e.target.value)} className="glass-input" />
                  <input placeholder="Date (e.g., 2025)" value={cert.date} onChange={(e) => updateItem('certifications', i, 'date', e.target.value)} className="glass-input" />
                  <div className="flex gap-2">
                    <input placeholder="Credential URL" value={cert.credentialUrl || ''} onChange={(e) => updateItem('certifications', i, 'credentialUrl', e.target.value)} className="glass-input flex-1" />
                    <button onClick={() => removeItem('certifications', i)} className="p-2.5 text-rose-300 hover:bg-rose-500/10 rounded-xl"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 7: ACHIEVEMENTS */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">Achievements & Leadership</h2>
                <button type="button" onClick={() => addItem('achievements', { title: '', category: 'Award', description: '', date: '' })} className="btn-glass py-1.5 px-3 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Achievement
                </button>
              </div>
              {(form.achievements || []).map((ach, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input placeholder="Title" value={ach.title} onChange={(e) => updateItem('achievements', i, 'title', e.target.value)} className="glass-input md:col-span-2" />
                    <div className="flex gap-2">
                      <select value={ach.category} onChange={(e) => updateItem('achievements', i, 'category', e.target.value)} className="glass-select flex-1 bg-[#0F1525]">
                        {['Award', 'Hackathon', 'Leadership', 'Publication', 'Extracurricular'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                      <button onClick={() => removeItem('achievements', i)} className="p-2.5 text-rose-300 hover:bg-rose-500/10 rounded-xl"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <input placeholder="Short description" value={ach.description || ''} onChange={(e) => updateItem('achievements', i, 'description', e.target.value)} className="glass-input" />
                </div>
              ))}
            </div>
          )}

          {/* STEP 8: SOCIAL PROFILES */}
          {step === 7 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">LinkedIn URL</label>
                <input value={form.linkedinUrl || ''} onChange={(e) => updateField('linkedinUrl', e.target.value)} className="glass-input" placeholder="https://linkedin.com/in/..." />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">GitHub URL</label>
                <input value={form.githubUrl || ''} onChange={(e) => updateField('githubUrl', e.target.value)} className="glass-input" placeholder="https://github.com/..." />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Instagram URL</label>
                <input value={form.instagramUrl || ''} onChange={(e) => updateField('instagramUrl', e.target.value)} className="glass-input" placeholder="https://instagram.com/..." />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Personal Website</label>
                <input value={form.websiteUrl || ''} onChange={(e) => updateField('websiteUrl', e.target.value)} className="glass-input" placeholder="https://yourdomain.com" />
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn-glass py-2.5 px-5 text-xs">
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep((s) => s + 1)} className="btn-primary py-2.5 px-6 text-xs">
            Next Step <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={() => handleSave(true)} className="btn-primary py-2.5 px-6 text-xs">
            Save & Launch Live Editor <Sliders className="h-4 w-4" />
          </button>
        )}
      </div>
    </PageTransition>
  );
}
