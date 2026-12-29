import { Cpu, Sparkles, Layers, ArrowRight } from 'lucide-react';
import { AvatarBlock, MetaRow, ProjectLinks, SocialRow, useTemplateHelpers } from './templateHelpers';

/* 3. CREATIVE DESIGNER — Expressive chromatic gallery layout */
export function CreativeDesignerTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#EC4899';

  return (
    <div className="min-h-full bg-[#0C0714] text-white p-6 sm:p-10 relative overflow-hidden font-sans" style={{ fontFamily }}>
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full blur-[110px] opacity-30" style={{ background: accentColor }} />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-violet-600/25 blur-[120px]" />

      <div className="relative max-w-5xl mx-auto space-y-12">
        {isVisible('hero') && (
          <header className="space-y-6 pt-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs uppercase tracking-widest">
              <Sparkles className="h-3.5 w-3.5" style={{ color: accentColor }} />
              Creative Portfolio
            </div>
            <h1 className="font-display text-5xl sm:text-7xl font-extrabold tracking-tight leading-[0.95]">
              {portfolio.fullName || 'Your Name'}
              <span className="block font-serif italic font-normal text-4xl sm:text-5xl mt-2" style={{ color: accentColor }}>
                {portfolio.professionalTitle || 'Visual Designer'}
              </span>
            </h1>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <AvatarBlock portfolio={portfolio} initials={initials} size="lg" accent={accentColor} rounded="rounded-full" />
              <div className="max-w-lg space-y-3">
                {portfolio.headline && <p className="text-slate-300 text-sm sm:text-base">{portfolio.headline}</p>}
                <SocialRow portfolio={portfolio} dark accent={accentColor} />
              </div>
            </div>
          </header>
        )}

        {isVisible('projects') && portfolio.projects?.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Layers className="h-5 w-5" style={{ color: accentColor }} /> Case Studies
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {portfolio.projects.map((p, i) => (
                <article
                  key={i}
                  className="rounded-3xl border border-white/12 p-6 relative overflow-hidden group transition-transform duration-300 hover:-translate-y-1"
                  style={{
                    background:
                      i % 2 === 0
                        ? `linear-gradient(145deg, ${accentColor}22, rgba(255,255,255,0.03))`
                        : 'linear-gradient(145deg, rgba(139,92,246,0.18), rgba(6,182,212,0.06))',
                  }}
                >
                  <div className="flex items-center justify-between text-xs uppercase tracking-widest text-white/50 mb-6">
                    <span>0{i + 1}</span>
                    <span>{(p.technologies || [])[0] || 'Featured'}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">{p.name}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">{p.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {(p.technologies || []).map((t, j) => (
                      <span key={j} className="text-[10px] px-2.5 py-1 rounded-full bg-black/30 border border-white/10 text-white/80">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4">
                    <ProjectLinks project={p} dark accent={accentColor} onProjectClick={onProjectClick} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {isVisible('about') && portfolio.aboutMe && (
          <section className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-7">
            <h2 className="font-serif italic text-3xl mb-3" style={{ color: accentColor }}>The Philosophy</h2>
            <p className="text-sm text-slate-200 leading-7 whitespace-pre-line">{portfolio.aboutMe}</p>
          </section>
        )}

        {isVisible('skills') && portfolio.skills?.length > 0 && (
          <section className="flex flex-wrap gap-2.5">
            {portfolio.skills.map((s, i) => (
              <span
                key={i}
                className="px-4 py-2 rounded-full text-xs font-medium border border-white/12 bg-white/[0.05] text-white"
              >
                {s.name}
              </span>
            ))}
          </section>
        )}

        {isVisible('experience') && portfolio.experiences?.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold">Journey</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.experiences.map((exp, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="text-xs text-white/50">{exp.duration}</div>
                  <div className="font-semibold text-white mt-1">{exp.jobTitle}</div>
                  <div className="text-xs" style={{ color: accentColor }}>{exp.company}</div>
                  <p className="text-xs text-slate-300 mt-2 whitespace-pre-line">{exp.responsibilities}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('contact') && (
          <footer className="rounded-3xl border border-white/12 bg-white/[0.05] p-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-bold flex items-center gap-2">
                Let’s create something iconic <ArrowRight className="h-5 w-5" style={{ color: accentColor }} />
              </h3>
              <div className="mt-2"><MetaRow portfolio={portfolio} dark /></div>
            </div>
            <SocialRow portfolio={portfolio} dark accent={accentColor} />
          </footer>
        )}
      </div>
    </div>
  );
}

/* 4. AI/ML ENGINEER — Neural obsidian cyan blueprint */
export function AiMlEngineerTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#06B6D4';

  return (
    <div
      className="min-h-full bg-[#050A12] text-slate-100 p-6 sm:p-10 relative font-sans"
      style={{
        fontFamily,
        backgroundImage:
          'radial-gradient(rgba(6,182,212,0.12) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      <div className="max-w-5xl mx-auto space-y-8">
        {isVisible('hero') && (
          <header className="rounded-2xl border border-cyan-500/20 bg-[#081220]/90 backdrop-blur-xl p-7 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25" style={{ color: accentColor }}>
                <Cpu className="h-3.5 w-3.5" /> AI / ML Research & Systems
              </div>
              <h1 className="font-space text-3xl sm:text-5xl font-bold tracking-tight text-white">
                {portfolio.fullName || 'Your Name'}
              </h1>
              <p className="text-sm sm:text-base font-mono" style={{ color: accentColor }}>
                {portfolio.professionalTitle || 'Machine Learning Engineer'}
              </p>
              {portfolio.headline && <p className="text-sm text-slate-300 max-w-xl">{portfolio.headline}</p>}
              <SocialRow portfolio={portfolio} dark accent={accentColor} />
            </div>
            <div className="flex flex-col items-start md:items-end gap-3">
              <AvatarBlock portfolio={portfolio} initials={initials} size="xl" accent={accentColor} rounded="rounded-2xl" />
              <div className="font-mono text-[11px] text-slate-400">
                models_deployed: <span className="text-cyan-300">{portfolio.projects?.length || 0}</span> · nodes: <span className="text-cyan-300">{portfolio.skills?.length || 0}</span>
              </div>
            </div>
          </header>
        )}

        {isVisible('about') && portfolio.aboutMe && (
          <section className="rounded-2xl border border-cyan-500/15 bg-[#081220]/85 p-6">
            <h2 className="font-mono text-xs uppercase tracking-widest mb-2.5" style={{ color: accentColor }}>Research Abstract</h2>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{portfolio.aboutMe}</p>
          </section>
        )}

        {isVisible('skills') && portfolio.skills?.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: accentColor }}>Architecture & Stack Matrix</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {portfolio.skills.map((s, i) => (
                <div key={i} className="rounded-xl border border-cyan-500/15 bg-[#081220]/90 p-3.5 font-mono">
                  <div className="text-[10px] text-slate-500 uppercase">{s.category || 'TECH'}</div>
                  <div className="text-xs font-semibold text-white mt-0.5">{s.name}</div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className="h-1 flex-1 rounded bg-white/10 overflow-hidden">
                      <div className="h-full" style={{ width: `${s.proficiency || 85}%`, background: accentColor }} />
                    </div>
                    <span className="text-[10px] text-cyan-300">{(s.proficiency || 85) / 100}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {isVisible('projects') && portfolio.projects?.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: accentColor }}>Model Pipelines & Systems</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((p, i) => (
                <div key={i} className="rounded-2xl border border-cyan-500/20 bg-[#081220]/90 p-5 flex flex-col justify-between">
                  <div>
                    <div className="font-mono text-[10px] text-cyan-400/80 mb-1">PIPELINE_0{i + 1}</div>
                    <h3 className="font-space text-lg font-semibold text-white">{p.name}</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(p.technologies || []).map((t, j) => (
                        <span key={j} className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-200 border border-cyan-400/20">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isVisible('experience') && portfolio.experiences?.length > 0 && (
            <section className="rounded-2xl border border-cyan-500/15 bg-[#081220]/85 p-5 space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: accentColor }}>Experience</h2>
              {portfolio.experiences.map((exp, i) => (
                <div key={i} className="border-l border-cyan-500/40 pl-3">
                  <div className="text-sm font-semibold text-white">{exp.jobTitle}</div>
                  <div className="text-xs text-cyan-300 font-mono">{exp.company} · {exp.duration}</div>
                  <p className="text-xs text-slate-300 mt-1.5 whitespace-pre-line">{exp.responsibilities}</p>
                </div>
              ))}
            </section>
          )}
          <div className="space-y-4">
            {isVisible('education') && portfolio.education?.length > 0 && (
              <section className="rounded-2xl border border-cyan-500/15 bg-[#081220]/85 p-5 space-y-2">
                <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: accentColor }}>Education</h2>
                {portfolio.education.map((e, i) => (
                  <div key={i} className="text-xs">
                    <div className="font-semibold text-white">{e.degree}</div>
                    <div className="text-slate-400">{e.college} · {e.graduationYear}</div>
                  </div>
                ))}
              </section>
            )}
            {isVisible('certifications') && portfolio.certifications?.length > 0 && (
              <section className="rounded-2xl border border-cyan-500/15 bg-[#081220]/85 p-5 space-y-2">
                <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: accentColor }}>Credentials</h2>
                {portfolio.certifications.map((c, i) => (
                  <div key={i} className="text-xs">
                    <div className="font-semibold text-white">{c.name}</div>
                    <div className="text-slate-400">{c.issuingOrganization} · {c.date}</div>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>

        {isVisible('contact') && (
          <footer className="border-t border-cyan-500/15 pt-5 flex flex-wrap justify-between gap-4 text-xs text-slate-400">
            <MetaRow portfolio={portfolio} dark />
            <span className="font-mono">AI/ML Edition · PORTIFY</span>
          </footer>
        )}
      </div>
    </div>
  );
}
