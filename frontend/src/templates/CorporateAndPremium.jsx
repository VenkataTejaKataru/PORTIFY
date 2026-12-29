import { Building2, Sparkles, ArrowUpRight } from 'lucide-react';
import { AvatarBlock, MetaRow, ProjectLinks, SocialRow, useTemplateHelpers, Award, GraduationCap } from './templateHelpers';

/* 7. CORPORATE PROFESSIONAL — Executive light theme */
export function CorporateProfessionalTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#2563EB';

  return (
    <div className="min-h-full bg-slate-50 text-slate-900 font-sans" style={{ fontFamily }}>
      {/* Executive Top Band */}
      {isVisible('hero') && (
        <header className="bg-slate-900 text-white px-7 sm:px-12 py-12">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-blue-300">
                <Building2 className="h-3.5 w-3.5" /> Executive Profile
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">{portfolio.fullName || 'Your Name'}</h1>
              <p className="text-base text-slate-300">{portfolio.professionalTitle || 'Product & Strategy Leader'}</p>
              {portfolio.headline && <p className="text-sm text-slate-400 max-w-xl pt-1">{portfolio.headline}</p>}
              <div className="pt-2">
                <SocialRow portfolio={portfolio} dark accent={accentColor} />
              </div>
            </div>
            <AvatarBlock portfolio={portfolio} initials={initials} size="xl" accent={accentColor} rounded="rounded-2xl" />
          </div>
        </header>
      )}

      <div className="max-w-5xl mx-auto p-7 sm:p-12 space-y-10">
        {isVisible('about') && portfolio.aboutMe && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] mb-3" style={{ color: accentColor }}>Executive Overview</h2>
            <p className="text-sm text-slate-700 leading-7 whitespace-pre-line">{portfolio.aboutMe}</p>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-8 space-y-6">
            {isVisible('experience') && portfolio.experiences?.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: accentColor }}>Career History</h2>
                {portfolio.experiences.map((exp, i) => (
                  <div key={i} className="pb-5 last:pb-0 border-b last:border-b-0 border-slate-100">
                    <div className="flex flex-wrap justify-between gap-2">
                      <h3 className="font-semibold text-slate-900">{exp.jobTitle}</h3>
                      <span className="text-xs text-slate-500 font-medium">{exp.duration}</span>
                    </div>
                    <p className="text-xs font-semibold mt-0.5" style={{ color: accentColor }}>{exp.company}</p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed whitespace-pre-line">{exp.responsibilities}</p>
                  </div>
                ))}
              </section>
            )}

            {isVisible('projects') && portfolio.projects?.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: accentColor }}>Key Initiatives</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {portfolio.projects.map((p, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 p-4 bg-slate-50/70">
                      <h3 className="font-semibold text-sm text-slate-900">{p.name}</h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{p.description}</p>
                      <ProjectLinks project={p} dark={false} accent={accentColor} onProjectClick={onProjectClick} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="md:col-span-4 space-y-6">
            {isVisible('skills') && portfolio.skills?.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: accentColor }}>Core Competencies</h2>
                <div className="flex flex-wrap gap-1.5">
                  {portfolio.skills.map((s, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">{s.name}</span>
                  ))}
                </div>
              </section>
            )}

            {isVisible('education') && portfolio.education?.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] flex items-center gap-1.5" style={{ color: accentColor }}>
                  <GraduationCap className="h-3.5 w-3.5" /> Education
                </h2>
                {portfolio.education.map((e, i) => (
                  <div key={i} className="text-xs">
                    <div className="font-semibold text-slate-900">{e.degree}</div>
                    <div className="text-slate-600">{e.college}</div>
                    <div className="text-slate-400">{e.graduationYear}</div>
                  </div>
                ))}
              </section>
            )}

            {isVisible('certifications') && portfolio.certifications?.length > 0 && (
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] flex items-center gap-1.5" style={{ color: accentColor }}>
                  <Award className="h-3.5 w-3.5" /> Certifications
                </h2>
                {portfolio.certifications.map((c, i) => (
                  <div key={i} className="text-xs">
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-slate-500">{c.issuingOrganization} · {c.date}</div>
                  </div>
                ))}
              </section>
            )}
          </aside>
        </div>

        {isVisible('contact') && (
          <footer className="border-t border-slate-200 pt-6 flex flex-wrap justify-between gap-4 text-xs text-slate-500">
            <MetaRow portfolio={portfolio} dark={false} />
            <span>Corporate Edition · PORTIFY</span>
          </footer>
        )}
      </div>
    </div>
  );
}

/* 8. PREMIUM DARK PORTFOLIO — Flagship glassmorphic aurora showcase */
export function PremiumDarkTemplate({ portfolio, onProjectClick }) {
  const { isVisible, accent, fontFamily, initials } = useTemplateHelpers(portfolio);
  const accentColor = accent || '#8B5CF6';

  return (
    <div className="min-h-full bg-[#080B14] text-[#F8FAFC] p-6 sm:p-10 relative overflow-hidden font-sans" style={{ fontFamily }}>
      <div className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full blur-[130px] opacity-30" style={{ background: accentColor }} />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-[120px]" />

      <div className="relative max-w-5xl mx-auto space-y-10">
        {isVisible('hero') && (
          <header className="rounded-3xl border border-white/[0.1] bg-white/[0.04] backdrop-blur-2xl p-8 sm:p-10 shadow-glass">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-xs font-medium text-violet-200">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: accentColor }} /> Selected Portfolio
                </span>
                <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.03]">
                  {portfolio.fullName || 'Your Name'}
                </h1>
                <p className="text-base sm:text-lg font-medium bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(90deg, #C084FC, ${accentColor}, #06B6D4)` }}>
                  {portfolio.professionalTitle || 'Full-Stack Architect'}
                </p>
                {portfolio.headline && <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">{portfolio.headline}</p>}
                <SocialRow portfolio={portfolio} dark accent={accentColor} />
              </div>
              <AvatarBlock portfolio={portfolio} initials={initials} size="xl" accent={accentColor} rounded="rounded-3xl" className="shadow-primary" />
            </div>
          </header>
        )}

        {isVisible('about') && portfolio.aboutMe && (
          <section className="rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl p-7">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-3">About</p>
            <p className="text-sm sm:text-base text-slate-200 leading-8 whitespace-pre-line">{portfolio.aboutMe}</p>
          </section>
        )}

        {isVisible('projects') && portfolio.projects?.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl font-bold tracking-tight">Featured Work</h2>
              <span className="text-xs text-slate-400">{portfolio.projects.length} projects</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((p, i) => (
                <article key={i} className="group rounded-3xl border border-white/[0.09] bg-white/[0.04] backdrop-blur-xl p-6 hover:border-white/20 hover:bg-white/[0.06] transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-white">{p.name}</h3>
                      <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-cyan-300 transition-colors shrink-0" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {(p.technologies || []).map((t, j) => (
                        <span key={j} className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-slate-200">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3">
                    <ProjectLinks project={p} dark accent={accentColor} onProjectClick={onProjectClick} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {isVisible('skills') && portfolio.skills?.length > 0 && (
          <section className="rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl p-7 space-y-4">
            <h2 className="font-display text-xl font-bold">Capabilities</h2>
            <div className="flex flex-wrap gap-2">
              {portfolio.skills.map((s, i) => (
                <span key={i} className="px-3.5 py-1.5 rounded-full text-xs font-medium border border-white/10 bg-white/[0.05] text-slate-100">
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {isVisible('experience') && portfolio.experiences?.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold">Experience</h2>
            <div className="space-y-3">
              {portfolio.experiences.map((exp, i) => (
                <div key={i} className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 sm:p-6">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-white">{exp.jobTitle}</h3>
                      <p className="text-xs font-medium" style={{ color: accentColor }}>{exp.company}</p>
                    </div>
                    <span className="text-xs text-slate-400">{exp.duration}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 mt-3 whitespace-pre-line leading-relaxed">{exp.responsibilities}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isVisible('education') && portfolio.education?.length > 0 && (
            <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 space-y-2.5">
              <h2 className="font-display text-base font-semibold flex items-center gap-2"><GraduationCap className="h-4 w-4" style={{ color: accentColor }} /> Education</h2>
              {portfolio.education.map((e, i) => (
                <div key={i} className="text-xs space-y-0.5">
                  <div className="font-semibold text-white text-sm">{e.degree}</div>
                  <div className="text-slate-300">{e.college} · {e.graduationYear}</div>
                  {e.cgpa && <div className="text-slate-400">CGPA {e.cgpa}</div>}
                </div>
              ))}
            </section>
          )}
          {isVisible('certifications') && portfolio.certifications?.length > 0 && (
            <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 space-y-2.5">
              <h2 className="font-display text-base font-semibold flex items-center gap-2"><Award className="h-4 w-4" style={{ color: accentColor }} /> Certifications</h2>
              {portfolio.certifications.map((c, i) => (
                <div key={i} className="text-xs space-y-0.5">
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-slate-400">{c.issuingOrganization} · {c.date}</div>
                </div>
              ))}
            </section>
          )}
        </div>

        {isVisible('contact') && (
          <footer className="border-t border-white/10 pt-6 flex flex-wrap justify-between gap-4 text-xs text-slate-400">
            <MetaRow portfolio={portfolio} dark />
            <span>Crafted with PORTIFY</span>
          </footer>
        )}
      </div>
    </div>
  );
}
