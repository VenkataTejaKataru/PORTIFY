import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { LoadingScreen } from '../animations/motionPrimitives';
import { api } from '../services/api';

export function PublicPortfolioPage() {
  const { slug } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.portfolios
      .getPublic(slug)
      .then((res) => {
        const p = res.data.portfolio;
        setPortfolio(p);
        document.title = p.seoTitle || `${p.fullName} — ${p.professionalTitle}`;
      })
      .catch((err) => setError(err.message || 'Portfolio not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleProjectClick = (project) => {
    if (!project?.id) return;
    api.analytics.track({ portfolioSlug: slug, eventType: 'PROJECT_CLICK', projectId: project.id }).catch(() => {});
  };

  if (loading) return <LoadingScreen message="Loading portfolio..." />;

  if (error || !portfolio) {
    return (
      <div className="min-h-screen bg-[#080B14] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold">Portfolio unavailable</h1>
        <p className="text-sm text-slate-400 max-w-md">{error || 'This portfolio may be unpublished or moved.'}</p>
        <Link to="/" className="btn-primary text-xs py-2.5 px-5">Explore PORTIFY</Link>
      </div>
    );
  }

  return <TemplateRenderer templateSlug={portfolio.templateSlug} portfolio={portfolio} onProjectClick={handleProjectClick} />;
}
