import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  LayoutTemplate,
  Eye,
  FileText,
  Rocket,
  BarChart3,
  ArrowRight,
  Check,
  ChevronDown,
  Github,
  QrCode,
  ShieldCheck,
  Star,
  MousePointerClick,
} from 'lucide-react';
import {
  AuroraBackground,
  ScrollProgressBar,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
  MagneticButton,
  TiltGlassCard,
  FloatingWidget,
  EASE_OUT_EXPO,
} from '../animations/motionPrimitives';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Modal } from '../components/Modal';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import {
  TEMPLATE_CATALOG,
  DEMO_PORTFOLIO,
  DEMO_TESTIMONIALS,
  PRICING_PLANS,
  FAQS,
} from '../services/sampleData';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI-Powered Content Generation',
    desc: 'Generate tailored About Me stories, punchy project summaries, headlines, and skill recommendations securely via server-side AI.',
    accent: 'from-violet-500/20 to-fuchsia-500/10',
  },
  {
    icon: LayoutTemplate,
    title: '8 Functional Portfolio Templates',
    desc: 'Switch seamlessly between Developer, Minimal, Designer, AI/ML, Data Scientist, Fresher, Corporate, and Flagship Dark layouts.',
    accent: 'from-cyan-500/20 to-blue-500/10',
  },
  {
    icon: Eye,
    title: 'Real-Time Split-Screen Editor',
    desc: 'Tweak themes, fonts, accent colors, and section visibility on the left while watching your live portfolio update instantly.',
    accent: 'from-indigo-500/20 to-violet-500/10',
  },
  {
    icon: FileText,
    title: 'ATS-Friendly Resume Builder',
    desc: 'Reuse your portfolio data to generate clean, recruiter-ready PDF resumes exported straight from the backend.',
    accent: 'from-emerald-500/20 to-cyan-500/10',
  },
  {
    icon: Rocket,
    title: 'One-Click Publishing & QR',
    desc: 'Launch with a custom shareable URL slug, built-in SEO metadata, social sharing, and instant scannable QR codes.',
    accent: 'from-purple-500/20 to-pink-500/10',
  },
  {
    icon: BarChart3,
    title: 'Real Visitor Analytics',
    desc: 'Track real page views, unique hashed visitors, project clicks, devices, and referral sources persisted in PostgreSQL.',
    accent: 'from-sky-500/20 to-indigo-500/10',
  },
];

const STEPS = [
  { num: '01', title: 'Create an account', desc: 'Secure JWT signup with profile setup & email verification flow.' },
  { num: '02', title: 'Enter your story', desc: 'Complete the guided 8-step builder or import repos from GitHub.' },
  { num: '03', title: 'Select a template', desc: 'Choose from 8 distinctive, fully responsive portfolio architectures.' },
  { num: '04', title: 'Customize live', desc: 'Fine-tune typography, palette, AI copy, and section order in real time.' },
  { num: '05', title: 'Publish & share', desc: 'Go live with a custom slug, QR code, and exportable PDF resume.' },
];

export function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();
  const { enterDemoSandbox, isAuthenticated } = useAuth();

  const categories = ['All', ...new Set(TEMPLATE_CATALOG.map((t) => t.category))];
  const filteredTemplates =
    selectedCategory === 'All'
      ? TEMPLATE_CATALOG
      : TEMPLATE_CATALOG.filter((t) => t.category === selectedCategory);

  const handleUseTemplate = (slug) => {
    setPreviewTemplate(null);
    if (!isAuthenticated) enterDemoSandbox();
    navigate(`/editor?template=${slug}`);
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <AuroraBackground intensity="normal" />
      <ScrollProgressBar />
      <Navbar />

      {/* ==================================== HERO ==================================== */}
      <section id="home" className="relative pt-32 sm:pt-40 pb-20 sm:pb-28 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            >
              <span className="section-badge">
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                AI-Powered Portfolio Builder · v1.0
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="font-display text-4xl sm:text-6xl lg:text-[68px] font-extrabold tracking-tight leading-[1.05] text-white"
            >
              Your Talent Deserves
              <br />
              <span className="text-gradient">A Beautiful Digital Identity.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT_EXPO }}
              className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed"
            >
              Build a stunning professional portfolio in minutes. Showcase your skills, projects, and achievements with elegance.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center justify-center gap-3.5 pt-2"
            >
              <MagneticButton
                onClick={() => {
                  if (!isAuthenticated) enterDemoSandbox();
                  navigate('/builder');
                }}
                className="btn-primary px-7 py-3.5 text-sm"
              >
                Build My Portfolio <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <MagneticButton
                onClick={() => document.querySelector('#templates')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-glass px-7 py-3.5 text-sm"
              >
                Explore Templates
              </MagneticButton>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-400"
            >
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Free to start</span>
              <span className="inline-flex items-center gap-1.5"><LayoutTemplate className="h-3.5 w-3.5 text-violet-400" /> 8 functional templates</span>
              <span className="inline-flex items-center gap-1.5"><Github className="h-3.5 w-3.5 text-cyan-400" /> GitHub import</span>
              <span className="inline-flex items-center gap-1.5"><QrCode className="h-3.5 w-3.5 text-purple-300" /> QR & PDF export</span>
            </motion.div>
          </div>

          {/* Animated Hero Visual Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE_OUT_EXPO }}
            className="relative mt-14 sm:mt-20 mx-auto max-w-5xl"
          >
            {/* Outer glass frame */}
            <div className="relative rounded-[28px] p-2 sm:p-3 bg-gradient-to-b from-white/[0.12] via-white/[0.04] to-transparent border border-white/[0.12] shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
              <div className="rounded-[22px] bg-[#0B1020]/95 border border-white/[0.08] overflow-hidden">
                {/* Browser chrome */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
                  </div>
                  <div className="rounded-lg bg-white/[0.05] border border-white/[0.07] px-4 py-1 text-[11px] font-mono text-slate-400">
                    portify.app/p/aarav-mehta-demo
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-400/20">
                    Demo Preview
                  </span>
                </div>

                {/* Live Mini Hero Composition */}
                <div className="p-6 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-5 relative">
                  <div className="md:col-span-7 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 flex items-center justify-center font-display text-xl font-bold text-white shadow-primary">
                        AM
                      </div>
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white">Aarav Mehta</h3>
                        <p className="text-xs sm:text-sm text-cyan-300">Full-Stack Engineer & AI Builder</p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
                      Crafting resilient cloud platforms, real-time collaborative editors, and applied AI systems with obsessively refined UX.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'Python'].map((skill) => (
                        <span key={skill} className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/[0.06] border border-white/[0.09] text-slate-200">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-5 grid grid-cols-1 gap-3">
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1.5 text-violet-300 font-medium"><Sparkles className="h-3 w-3" /> Featured Project</span>
                        <span className="font-mono text-emerald-400">Live</span>
                      </div>
                      <div className="font-display font-semibold text-white text-sm">PulseDB Studio</div>
                      <p className="text-[11px] text-slate-400">Visual PostgreSQL schema explorer & real-time query planner.</p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-slate-400">GitHub Integration</div>
                        <div className="text-sm font-semibold text-white mt-0.5">Auto-sync repos & stacks</div>
                      </div>
                      <div className="h-9 w-9 rounded-xl bg-white/[0.06] flex items-center justify-center">
                        <Github className="h-4 w-4 text-cyan-300" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Glass Widgets (Desktop only for clean mobile perf) */}
            <FloatingWidget
              className="absolute -left-6 top-20 z-20"
              duration={6.5}
              distance={9}
            >
              <div className="glass-panel-strong rounded-2xl px-4 py-3 flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-violet-500/20 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-violet-300" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">AI Copy Assistant</div>
                  <div className="text-[10px] text-slate-400">Headline & summary ready</div>
                </div>
              </div>
            </FloatingWidget>

            <FloatingWidget
              className="absolute -right-6 bottom-12 z-20"
              duration={7.2}
              delay={0.8}
              distance={11}
            >
              <div className="glass-panel-strong rounded-2xl px-4 py-3 flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-cyan-300" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">ATS Resume PDF</div>
                  <div className="text-[10px] text-slate-400">1-click portfolio export</div>
                </div>
              </div>
            </FloatingWidget>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-14 flex flex-col items-center gap-2 text-xs text-slate-500"
          >
            <MousePointerClick className="h-4 w-4 text-slate-400" />
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="h-7 w-4 rounded-full border border-white/15 flex justify-center pt-1.5"
            >
              <span className="h-1.5 w-1 rounded-full bg-violet-400" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ==================================== FEATURES ==================================== */}
      <section id="features" className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-14 space-y-4">
            <span className="section-badge">Capabilities</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Everything required to stand out.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Thoughtfully engineered workflows combining design elegance, AI copywriting, resume exports, and real analytics.
            </p>
          </ScrollReveal>

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, accent }) => (
              <StaggerItem key={title}>
                <TiltGlassCard className="p-6 sm:p-7 flex flex-col gap-4">
                  <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${accent} border border-white/10 flex items-center justify-center`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
                </TiltGlassCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ==================================== HOW IT WORKS ==================================== */}
      <section id="how-it-works" className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-14 space-y-4">
            <span className="section-badge">Workflow</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              From blank page to live URL in five steps.
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STEPS.map((step, i) => (
              <ScrollReveal key={step.num} delay={i * 0.06}>
                <div className="glass-card p-5 h-full flex flex-col justify-between gap-4 relative overflow-hidden">
                  <span className="font-mono text-2xl font-bold text-gradient">{step.num}</span>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-semibold text-white">{step.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================== TEMPLATE SHOWCASE ==================================== */}
      <section id="templates" className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-10 space-y-4">
            <span className="section-badge">Live Templates</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Eight distinct, functional architectures.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Not static mockups — every template renders real interactive sections using demo profile data so you can preview the real experience.
            </p>
          </ScrollReveal>

          {/* Filter pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  selectedCategory === cat
                    ? 'border-violet-400/50 bg-violet-500/20 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.07]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredTemplates.map((tpl) => (
              <motion.div
                key={tpl.slug}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="glass-card overflow-hidden flex flex-col group"
              >
                {/* Miniature scaled live preview */}
                <div className="relative h-48 overflow-hidden bg-[#0A0F1D] border-b border-white/[0.07]">
                  <div
                    className="origin-top-left pointer-events-none select-none"
                    style={{ width: '280%', transform: 'scale(0.357)' }}
                  >
                    <TemplateRenderer templateSlug={tpl.slug} portfolio={DEMO_PORTFOLIO} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080B14] via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setPreviewTemplate(tpl)}
                      className="btn-glass py-2 px-3.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </button>
                  </div>
                  <span
                    className="absolute top-2.5 right-2.5 text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-md border border-white/15"
                    style={{ background: tpl.isPremium ? 'rgba(139,92,246,0.35)' : 'rgba(6,182,212,0.28)', color: '#fff' }}
                  >
                    {tpl.isPremium ? 'Pro' : 'Free'}
                  </span>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-white">{tpl.name}</h3>
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: tpl.accentColor }} />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{tpl.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button onClick={() => setPreviewTemplate(tpl)} className="btn-glass py-1.5 text-[11px]">
                      Live Preview
                    </button>
                    <button onClick={() => handleUseTemplate(tpl.slug)} className="btn-primary py-1.5 text-[11px]">
                      Use Template
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================== TESTIMONIALS (DEMO) ==================================== */}
      <section className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="section-badge">Sample Stories · Demo Content</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Designed for first impressions.</h2>
            <p className="text-xs text-slate-500">Illustrative sample testimonials demonstrating the testimonial showcase layout.</p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DEMO_TESTIMONIALS.map((t) => (
              <ScrollReveal key={t.name}>
                <div className="glass-card p-6 h-full flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />)}
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">“{t.quote}”</p>
                  </div>
                  <div className="flex items-center gap-3 pt-2 border-t border-white/[0.06]">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white">
                      {t.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{t.name}</div>
                      <div className="text-[11px] text-slate-400">{t.role}</div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================== PRICING ==================================== */}
      <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-14 space-y-4">
            <span className="section-badge">Pricing</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Transparent plans as your career grows.
            </h2>
            <p className="text-slate-400 text-sm">Sample SaaS pricing tiers ready for billing integration.</p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {PRICING_PLANS.map((plan) => (
              <ScrollReveal key={plan.name}>
                <div
                  className={`rounded-3xl p-7 h-full flex flex-col justify-between backdrop-blur-xl border transition-all ${
                    plan.highlighted
                      ? 'bg-gradient-to-b from-violet-600/20 via-white/[0.06] to-cyan-500/10 border-violet-400/40 shadow-[0_20px_60px_rgba(139,92,246,0.25)] md:-translate-y-2'
                      : 'glass-card'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                      {plan.badge && (
                        <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-violet-500/25 border border-violet-400/40 text-violet-200">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-5 flex items-baseline gap-1.5">
                      <span className="font-display text-4xl font-extrabold text-white">{plan.price}</span>
                      <span className="text-xs text-slate-400">/{plan.period}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-3 leading-relaxed">{plan.tagline}</p>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-xs text-slate-200">
                          <Check className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to="/signup"
                    className={`mt-8 w-full py-3 text-xs font-semibold ${plan.highlighted ? 'btn-primary' : 'btn-glass'}`}
                  >
                    {plan.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================== FAQ ==================================== */}
      <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <ScrollReveal className="text-center mb-12 space-y-3">
            <span className="section-badge">FAQ</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Frequently asked questions</h2>
          </ScrollReveal>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="glass-card overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-medium text-sm text-white">{item.q}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-violet-300' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 text-sm text-slate-400 leading-relaxed">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-[32px] p-10 sm:p-14 text-center border border-white/[0.12] bg-gradient-to-br from-violet-600/20 via-[#0F1528]/90 to-cyan-500/15 backdrop-blur-2xl shadow-glass space-y-6">
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Ready to launch your digital identity?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
              Create your account or jump straight into the live interactive sandbox to test all 8 templates right now.
            </p>
            <div className="flex flex-wrap justify-center gap-3.5">
              <Link to="/signup" className="btn-primary px-7 py-3.5">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                onClick={() => {
                  enterDemoSandbox();
                  navigate('/dashboard');
                }}
                className="btn-glass px-7 py-3.5"
              >
                Explore Demo Sandbox
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Live Full Template Preview Modal */}
      <Modal
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate ? `${previewTemplate.name} — Live Preview (Demo Data)` : ''}
        subtitle={previewTemplate?.description}
        maxWidth="max-w-5xl"
      >
        {previewTemplate && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs px-3 py-1 rounded-full bg-violet-500/15 text-violet-200 border border-violet-400/25">
                Rendering live with sample profile: Aarav Mehta (Demo)
              </span>
              <button onClick={() => handleUseTemplate(previewTemplate.slug)} className="btn-primary text-xs py-2 px-4">
                Use This Template <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/10 max-h-[65vh] overflow-y-auto">
              <TemplateRenderer templateSlug={previewTemplate.slug} portfolio={DEMO_PORTFOLIO} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
