import { Github, Linkedin, Globe, Mail, Instagram, MapPin, Phone, ExternalLink, Award, GraduationCap } from 'lucide-react';

export const FONT_MAP = {
  Inter: "'Inter', system-ui, sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', 'Inter', sans-serif",
  'Space Grotesk': "'Space Grotesk', 'Inter', sans-serif",
  'Instrument Serif': "'Instrument Serif', Georgia, serif",
  'JetBrains Mono': "'JetBrains Mono', monospace",
};

export function useTemplateHelpers(portfolio) {
  const hidden = new Set(portfolio?.hiddenSections || []);
  const order = Array.isArray(portfolio?.sectionOrder) && portfolio.sectionOrder.length
    ? portfolio.sectionOrder
    : ['hero', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'achievements', 'contact'];
  const theme = portfolio?.themeConfig || {};
  const accent = theme.accentColor || '#8B5CF6';
  const fontFamily = FONT_MAP[theme.fontFamily] || undefined;

  const isVisible = (section) => !hidden.has(section);

  const initials = (portfolio?.fullName || 'PO')
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');

  return { isVisible, order, accent, fontFamily, initials, theme };
}

export function AvatarBlock({ portfolio, initials, size = 'lg', accent = '#8B5CF6', rounded = 'rounded-2xl', className = '' }) {
  const dims = size === 'xl' ? 'h-28 w-28 text-3xl' : size === 'lg' ? 'h-20 w-20 text-2xl' : 'h-14 w-14 text-lg';
  if (portfolio?.profileImageUrl) {
    return (
      <img
        src={portfolio.profileImageUrl}
        alt={portfolio.fullName || 'Profile'}
        className={`${dims} ${rounded} object-cover border border-white/15 shrink-0 ${className}`}
      />
    );
  }
  return (
    <div
      className={`${dims} ${rounded} flex items-center justify-center font-display font-bold text-white shrink-0 border border-white/15 ${className}`}
      style={{ background: `linear-gradient(135deg, ${accent}, #06B6D4)` }}
    >
      {initials}
    </div>
  );
}

export function SocialRow({ portfolio, dark = true, accent = '#8B5CF6' }) {
  const links = [
    { key: 'githubUrl', icon: Github, label: 'GitHub' },
    { key: 'linkedinUrl', icon: Linkedin, label: 'LinkedIn' },
    { key: 'websiteUrl', icon: Globe, label: 'Website' },
    { key: 'instagramUrl', icon: Instagram, label: 'Instagram' },
  ].filter((l) => Boolean(portfolio?.[l.key]));

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {links.map(({ key, icon: Icon, label }) => (
        <a
          key={key}
          href={portfolio[key]}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors ${
            dark
              ? 'border-white/10 bg-white/[0.05] text-slate-200 hover:border-white/25 hover:bg-white/[0.1]'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
          }`}
        >
          <Icon className="h-3.5 w-3.5" style={{ color: accent }} />
          {label}
        </a>
      ))}
      {portfolio?.email && (
        <a
          href={`mailto:${portfolio.email}`}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          style={{ background: accent }}
        >
          <Mail className="h-3.5 w-3.5" />
          Contact
        </a>
      )}
    </div>
  );
}

export function MetaRow({ portfolio, dark = true }) {
  const cls = dark ? 'text-slate-400' : 'text-slate-500';
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs ${cls}`}>
      {portfolio?.location && (
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {portfolio.location}
        </span>
      )}
      {portfolio?.email && (
        <span className="inline-flex items-center gap-1">
          <Mail className="h-3.5 w-3.5" />
          {portfolio.email}
        </span>
      )}
      {portfolio?.phone && (
        <span className="inline-flex items-center gap-1">
          <Phone className="h-3.5 w-3.5" />
          {portfolio.phone}
        </span>
      )}
    </div>
  );
}

export function ProjectLinks({ project, dark = true, accent = '#8B5CF6', onProjectClick }) {
  return (
    <div className="flex items-center gap-3 pt-2 text-xs font-medium">
      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => onProjectClick?.(project)}
          className={`inline-flex items-center gap-1 transition-colors ${dark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
        >
          <Github className="h-3.5 w-3.5" /> Code
        </a>
      )}
      {project.liveDemoUrl && (
        <a
          href={project.liveDemoUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => onProjectClick?.(project)}
          className="inline-flex items-center gap-1 transition-opacity hover:opacity-80"
          style={{ color: accent }}
        >
          <ExternalLink className="h-3.5 w-3.5" /> Live Demo
        </a>
      )}
    </div>
  );
}

export function EmptyPlaceholder({ text, dark = true }) {
  return (
    <p className={`text-sm italic ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{text}</p>
  );
}

export { Award, GraduationCap };
