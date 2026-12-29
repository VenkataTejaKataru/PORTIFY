import { Terminal, ArrowUpRight, FolderGit2, Briefcase, Sparkles } from 'lucide-react';
import { AvatarBlock, MetaRow, ProjectLinks, SocialRow, useTemplateHelpers, Award, GraduationCap } from './templateHelpers';

/* 1. MODERN DEVELOPER — Bento dark engineering layout with terminal aesthetic */
export function ModernDeveloperTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#8B5CF6';

  return (
    <div
      className="min-h-full bg-[#090D16] text-slate-100 p-6 sm:p-10 font-sans"
      style={{ fontFamily }}
    >
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Terminal Bar */}
        <div className="flex items-center justify-between border border-white/10 rounded-xl bg-white/[0.03] px-4 py-2.5 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            <span className="ml-2 text-slate-300">~/portfolios/{portfolio.slug || 'developer'}</span>
          </div>
          <span className="text-emerald-400 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> available
          </span>
        </div>

        {/* Hero Bento */}
        {isVisible('hero') && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-8 rounded-2xl border border-white/10 bg-[#0F1524] p-7 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full blur-3xl opacity-25" style={{ background: accentColor }} />
              <div className="relative space-y-4">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/10" style={{ color: accentColor }}>
                  <Terminal className="h-3.5 w-3.5" /> whoami
                </span>
                <div className="flex items-center gap-4">
                  <AvatarBlock portfolio={portfolio} initials={initials} size="lg" accent={accentColor} />
                  <div>
                    <h1 className="font-space text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      {portfolio.fullName || 'Your Name'}
                    </h1>
                    <p className="text-sm sm:text-base mt-1 font-medium" style={{ color: accentColor }}>
                      {portfolio.professionalTitle || 'Software Engineer'}
                    </p>
                  </div>
                </div>
                {portfolio.headline && <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">{portfolio.headline}</p>}
                <SocialRow portfolio={portfolio} dark accent={accentColor} />
              </div>
            </div>

            <div className="md:col-span-4 rounded-2xl border border-white/10 bg-[#0F1524] p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">System Specs</p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-white/[0.04] p-3 border border-white/[0.06]">
                    <div className="font-space text-2xl font-bold text-white">{portfolio.projects?.length || 0}</div>
                    <div className="text-[11px] text-slate-400">Projects</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] p-3 border border-white/[0.06]">
                    <div className="font-space text-2xl font-bold text-white">{portfolio.skills?.length || 0}</div>
                    <div className="text-[11px] text-slate-400">Skills</div>
                  </div>
                </div>
              </div>
              <MetaRow portfolio={portfolio} dark />
            </div>
          </div>
        )}

        {/* About */}
        {isVisible('about') && portfolio.aboutMe && (
          <section className="rounded-2xl border border-white/10 bg-[#0F1524] p-6 sm:p-7">
            <h2 className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: accentColor }}>// 01. About</h2>
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">{portfolio.aboutMe}</p>
          </section>
        )}

        {/* Skills */}
        {isVisible('skills') && portfolio.skills?.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: accentColor }}>// 02. Tech Stack</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {portfolio.skills.map((skill, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-[#0F1524] p-3.5">
                  <div className="flex justify-between items-center text-xs mb-2">
                    <span className="font-medium text-white truncate">{skill.name}</span>
                    <span className="font-mono text-[10px] text-slate-400">{skill.proficiency || 80}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${skill.proficiency || 80}%`, background: accentColor }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {isVisible('projects') && portfolio.projects?.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest flex items-center gap-2" style={{ color: accentColor }}>
              <FolderGit2 className="h-3.5 w-3.5" /> // 03. Featured Repositories
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((p, i) => (
                <div key={i} className="group rounded-2xl border border-white/10 bg-[#0F1524] p-5 hover:border-white/25 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-space font-semibold text-white text-base">{p.name}</h3>
                      <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-white transition-colors shrink-0" />
                    </div>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(p.technologies || []).map((t, j) => (
                        <span key={j} className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-slate-300 border border-white/[0.06]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ProjectLinks project={p} dark accent={accentColor} onProjectClick={onProjectClick} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {isVisible('experience') && portfolio.experiences?.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest flex items-center gap-2" style={{ color: accentColor }}>
              <Briefcase className="h-3.5 w-3.5" /> // 04. Experience
            </h2>
            <div className="space-y-3">
              {portfolio.experiences.map((exp, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-[#0F1524] p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-white">{exp.jobTitle}</h3>
                      <p className="text-xs font-mono" style={{ color: accentColor }}>{exp.company}</p>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">{exp.duration}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-3 whitespace-pre-line leading-relaxed">{exp.responsibilities}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Certs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isVisible('education') && portfolio.education?.length > 0 && (
            <section className="rounded-2xl border border-white/10 bg-[#0F1524] p-5 space-y-3">
              <h2 className="font-mono text-xs uppercase tracking-widest flex items-center gap-1.5" style={{ color: accentColor }}>
                <GraduationCap className="h-3.5 w-3.5" /> Education
              </h2>
              {portfolio.education.map((edu, i) => (
                <div key={i} className="text-xs space-y-0.5">
                  <div className="font-semibold text-white text-sm">{edu.degree}</div>
                  <div className="text-slate-300">{edu.college}</div>
                  <div className="text-slate-500 font-mono">{edu.graduationYear}{edu.cgpa ? ` • CGPA ${edu.cgpa}` : ''}</div>
                </div>
              ))}
            </section>
          )}

          {isVisible('certifications') && portfolio.certifications?.length > 0 && (
            <section className="rounded-2xl border border-white/10 bg-[#0F1524] p-5 space-y-3">
              <h2 className="font-mono text-xs uppercase tracking-widest flex items-center gap-1.5" style={{ color: accentColor }}>
                <Award className="h-3.5 w-3.5" /> Certifications
              </h2>
              {portfolio.certifications.map((c, i) => (
                <div key={i} className="text-xs space-y-0.5">
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-slate-400">{c.issuingOrganization} • {c.date}</div>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Achievements */}
        {isVisible('achievements') && portfolio.achievements?.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-[#0F1524] p-5 space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-widest flex items-center gap-1.5" style={{ color: accentColor }}>
              <Sparkles className="h-3.5 w-3.5" /> Achievements
            </h2>
            {portfolio.achievements.map((a, i) => (
              <div key={i} className="text-xs text-slate-300">
                <span className="font-semibold text-white">{a.title}</span>
                {a.description ? ` — ${a.description}` : ''}
              </div>
            ))}
          </section>
        )}

        {isVisible('contact') && (
          <footer className="border-t border-white/10 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <span>Built with PORTIFY • {portfolio.fullName}</span>
            <MetaRow portfolio={portfolio} dark />
          </footer>
        )}
      </div>
    </div>
  );
}

/* 2. MINIMAL PROFESSIONAL — Crisp Swiss Editorial light theme */
export function MinimalProfessionalTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#0284C7';

  return (
    <div className="min-h-full bg-[#FAF9F7] text-slate-900 p-7 sm:p-12 font-sans" style={{ fontFamily }}>
      <div className="max-w-3xl mx-auto space-y-12">
        {isVisible('hero') && (
          <header className="space-y-6 pb-10 border-b border-slate-200">
            <div className="flex items-start justify-between gap-6">
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{portfolio.location || 'Portfolio'}</p>
                <h1 className="font-serif text-5xl sm:text-6xl tracking-tight text-slate-900 leading-[1.02]">
                  {portfolio.fullName || 'Your Name'}
                </h1>
                <p className="text-lg text-slate-600 font-light">{portfolio.professionalTitle || 'Professional'}</p>
              </div>
              <AvatarBlock portfolio={portfolio} initials={initials} size="lg" accent={accentColor} rounded="rounded-full" className="border-slate-200" />
            </div>
            {portfolio.headline && <p className="text-base text-slate-700 leading-relaxed max-w-xl">{portfolio.headline}</p>}
            <SocialRow portfolio={portfolio} dark={false} accent={accentColor} />
          </header>
        )}

        {isVisible('about') && portfolio.aboutMe && (
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <h2 className="sm:col-span-3 text-xs uppercase tracking-[0.18em] text-slate-400 pt-1">About</h2>
            <p className="sm:col-span-9 text-sm text-slate-700 leading-7 whitespace-pre-line">{portfolio.aboutMe}</p>
          </section>
        )}

        {isVisible('experience') && portfolio.experiences?.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <h2 className="sm:col-span-3 text-xs uppercase tracking-[0.18em] text-slate-400 pt-1">Experience</h2>
            <div className="sm:col-span-9 space-y-6">
              {portfolio.experiences.map((exp, i) => (
                <div key={i} className="space-y-1.5 border-l-2 pl-4" style={{ borderColor: accentColor }}>
                  <div className="flex justify-between gap-3">
                    <h3 className="font-semibold text-slate-900 text-sm">{exp.jobTitle}</h3>
                    <span className="text-xs text-slate-400 shrink-0">{exp.duration}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-500">{exp.company}</p>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line pt-1">{exp.responsibilities}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('projects') && portfolio.projects?.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <h2 className="sm:col-span-3 text-xs uppercase tracking-[0.18em] text-slate-400 pt-1">Selected Work</h2>
            <div className="sm:col-span-9 divide-y divide-slate-200">
              {portfolio.projects.map((p, i) => (
                <div key={i} className="py-5 first:pt-0 space-y-1.5">
                  <h3 className="font-serif text-2xl text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.description}</p>
                  <p className="text-[11px] text-slate-400">{(p.technologies || []).join('  ·  ')}</p>
                  <ProjectLinks project={p} dark={false} accent={accentColor} onProjectClick={onProjectClick} />
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('skills') && portfolio.skills?.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <h2 className="sm:col-span-3 text-xs uppercase tracking-[0.18em] text-slate-400 pt-1">Expertise</h2>
            <div className="sm:col-span-9 flex flex-wrap gap-2">
              {portfolio.skills.map((s, i) => (
                <span key={i} className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs text-slate-700">
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {isVisible('education') && portfolio.education?.length > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <h2 className="sm:col-span-3 text-xs uppercase tracking-[0.18em] text-slate-400 pt-1">Education</h2>
            <div className="sm:col-span-9 space-y-3">
              {portfolio.education.map((e, i) => (
                <div key={i}>
                  <div className="font-medium text-sm text-slate-900">{e.degree}</div>
                  <div className="text-xs text-slate-500">{e.college} · {e.graduationYear}{e.cgpa ? ` · ${e.cgpa}` : ''}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('contact') && (
          <footer className="pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <MetaRow portfolio={portfolio} dark={false} />
            <span className="text-xs text-slate-400">Minimal Edition · PORTIFY</span>
          </footer>
        )}
      </div>
    </div>
  );
}
