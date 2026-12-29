import { BarChart3, Trophy, GraduationCap, Rocket } from 'lucide-react';
import { AvatarBlock, MetaRow, ProjectLinks, SocialRow, useTemplateHelpers } from './templateHelpers';

/* 5. DATA SCIENTIST — Analytical emerald metrics layout */
export function DataScientistTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#10B981';

  const metrics = [
    { label: 'Shipped Projects', value: portfolio.projects?.length || 0 },
    { label: 'Core Skills', value: portfolio.skills?.length || 0 },
    { label: 'Roles & Internships', value: portfolio.experiences?.length || 0 },
    { label: 'Credentials', value: portfolio.certifications?.length || 0 },
  ];

  return (
    <div className="min-h-full bg-[#07110E] text-slate-100 p-6 sm:p-10 font-sans" style={{ fontFamily }}>
      <div className="max-w-5xl mx-auto space-y-8">
        {isVisible('hero') && (
          <header className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-400/25 bg-emerald-500/10" style={{ color: accentColor }}>
                <BarChart3 className="h-3.5 w-3.5" /> Data & Insights Profile
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">{portfolio.fullName || 'Your Name'}</h1>
              <p className="text-base font-medium" style={{ color: accentColor }}>{portfolio.professionalTitle || 'Data Scientist'}</p>
              {portfolio.headline && <p className="text-sm text-slate-300 max-w-xl">{portfolio.headline}</p>}
              <SocialRow portfolio={portfolio} dark accent={accentColor} />
            </div>
            <div className="md:col-span-4 flex md:justify-end">
              <AvatarBlock portfolio={portfolio} initials={initials} size="xl" accent={accentColor} rounded="rounded-3xl" />
            </div>
          </header>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-2xl border border-emerald-400/15 bg-[#0C1B16] p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">{m.label}</div>
              <div className="font-display text-3xl font-bold mt-1" style={{ color: accentColor }}>{m.value}</div>
            </div>
          ))}
        </div>

        {isVisible('about') && portfolio.aboutMe && (
          <section className="rounded-2xl border border-white/10 bg-[#0C1B16] p-6">
            <h2 className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: accentColor }}>Executive Summary</h2>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{portfolio.aboutMe}</p>
          </section>
        )}

        {isVisible('skills') && portfolio.skills?.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-[#0C1B16] p-6 space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-widest" style={{ color: accentColor }}>Skill Proficiency Distribution</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
              {portfolio.skills.map((s, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">{s.name}</span>
                    <span className="font-mono text-emerald-300">{s.proficiency || 80}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${s.proficiency || 80}%`, background: `linear-gradient(90deg, ${accentColor}, #06B6D4)` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('projects') && portfolio.projects?.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest" style={{ color: accentColor }}>Case Studies & Models</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((p, i) => (
                <div key={i} className="rounded-2xl border border-emerald-400/15 bg-[#0C1B16] p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-white text-base">{p.name}</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(p.technologies || []).map((t, j) => (
                        <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-200 border border-emerald-400/20">{t}</span>
                      ))}
                    </div>
                  </div>
                  <ProjectLinks project={p} dark accent={accentColor} onProjectClick={onProjectClick} />
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('experience') && portfolio.experiences?.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest" style={{ color: accentColor }}>Experience</h2>
            {portfolio.experiences.map((exp, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-[#0C1B16] p-5">
                <div className="flex justify-between gap-3">
                  <div className="font-semibold text-white">{exp.jobTitle} — <span style={{ color: accentColor }}>{exp.company}</span></div>
                  <span className="text-xs font-mono text-slate-400">{exp.duration}</span>
                </div>
                <p className="text-xs text-slate-300 mt-2 whitespace-pre-line">{exp.responsibilities}</p>
              </div>
            ))}
          </section>
        )}

        {isVisible('contact') && (
          <footer className="border-t border-white/10 pt-5 flex flex-wrap justify-between gap-4 text-xs text-slate-400">
            <MetaRow portfolio={portfolio} dark />
            <span>Data Scientist Edition · PORTIFY</span>
          </footer>
        )}
      </div>
    </div>
  );
}

/* 6. FRESHER PORTFOLIO — Career-launchpad student & graduate layout */
export function FresherPortfolioTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#C084FC';

  return (
    <div className="min-h-full bg-[#0C0B1B] text-slate-100 p-6 sm:p-10 font-sans" style={{ fontFamily }}>
      <div className="max-w-4xl mx-auto space-y-8">
        {isVisible('hero') && (
          <header className="rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-500/15 via-white/[0.04] to-cyan-500/10 p-7 sm:p-9 text-center space-y-4">
            <div className="flex justify-center">
              <AvatarBlock portfolio={portfolio} initials={initials} size="xl" accent={accentColor} rounded="rounded-full" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3.5 py-1 text-xs font-medium" style={{ color: accentColor }}>
              <Rocket className="h-3.5 w-3.5" /> Open to Full-Time & Internship Opportunities
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">{portfolio.fullName || 'Your Name'}</h1>
            <p className="text-sm sm:text-base text-slate-300">{portfolio.professionalTitle || 'Computer Science Graduate'}</p>
            {portfolio.headline && <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">{portfolio.headline}</p>}
            <div className="flex justify-center pt-1">
              <SocialRow portfolio={portfolio} dark accent={accentColor} />
            </div>
          </header>
        )}

        {/* Education prioritized for freshers */}
        {isVisible('education') && portfolio.education?.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 text-white">
              <GraduationCap className="h-5 w-5" style={{ color: accentColor }} /> Education
            </h2>
            {portfolio.education.map((edu, i) => (
              <div key={i} className="flex flex-wrap justify-between gap-2 text-sm">
                <div>
                  <div className="font-semibold text-white">{edu.degree}</div>
                  <div className="text-xs text-slate-300">{edu.college}{edu.university ? ` • ${edu.university}` : ''}</div>
                  {edu.achievements && <div className="text-xs text-slate-400 mt-1">{edu.achievements}</div>}
                </div>
                <div className="text-right text-xs">
                  <div className="font-medium text-white">{edu.graduationYear}</div>
                  {edu.cgpa && <div style={{ color: accentColor }}>CGPA: {edu.cgpa}</div>}
                </div>
              </div>
            ))}
          </section>
        )}

        {isVisible('skills') && portfolio.skills?.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-white">Skills & Technologies</h2>
            <div className="flex flex-wrap gap-2">
              {portfolio.skills.map((s, i) => (
                <span key={i} className="px-3.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-medium text-slate-100">
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {isVisible('projects') && portfolio.projects?.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-white">Capstone & Personal Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((p, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{p.name}</h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(p.technologies || []).map((t, j) => (
                        <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-200">{t}</span>
                      ))}
                    </div>
                  </div>
                  <ProjectLinks project={p} dark accent={accentColor} onProjectClick={onProjectClick} />
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('achievements') && portfolio.achievements?.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2 text-white">
              <Trophy className="h-5 w-5" style={{ color: accentColor }} /> Hackathons & Achievements
            </h2>
            {portfolio.achievements.map((a, i) => (
              <div key={i} className="text-xs text-slate-300">
                <span className="font-semibold text-white">{a.title}</span> — {a.description}
              </div>
            ))}
          </section>
        )}

        {isVisible('contact') && (
          <footer className="text-center border-t border-white/10 pt-6 space-y-2">
            <div className="flex justify-center"><MetaRow portfolio={portfolio} dark /></div>
            <p className="text-xs text-slate-500">Fresher Launchpad · PORTIFY</p>
          </footer>
        )}
      </div>
    </div>
  );
}
