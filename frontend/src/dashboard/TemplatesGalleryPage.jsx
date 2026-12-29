import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ArrowRight } from 'lucide-react';
import { PageTransition } from '../animations/motionPrimitives';
import { Modal } from '../components/Modal';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { TEMPLATE_CATALOG, DEMO_PORTFOLIO } from '../services/sampleData';

export function TemplatesGalleryPage() {
  const [category, setCategory] = useState('All');
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();

  const categories = ['All', ...new Set(TEMPLATE_CATALOG.map((t) => t.category))];
  const items = category === 'All' ? TEMPLATE_CATALOG : TEMPLATE_CATALOG.filter((t) => t.category === category);

  return (
    <PageTransition className="space-y-7">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Portfolio Templates</h1>
        <p className="text-sm text-slate-400 mt-1">All 8 layouts are fully functional React templates you can switch between instantly.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              category === cat
                ? 'border-violet-400/50 bg-violet-500/20 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {items.map((tpl) => (
          <div key={tpl.slug} className="glass-card overflow-hidden flex flex-col">
            <div className="relative h-48 overflow-hidden bg-[#0A0F1D] border-b border-white/[0.08]">
              <div className="origin-top-left pointer-events-none select-none" style={{ width: '280%', transform: 'scale(0.357)' }}>
                <TemplateRenderer templateSlug={tpl.slug} portfolio={DEMO_PORTFOLIO} />
              </div>
              <span
                className="absolute top-2.5 right-2.5 text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-md border border-white/15 text-white"
                style={{ background: tpl.isPremium ? 'rgba(139,92,246,0.4)' : 'rgba(6,182,212,0.35)' }}
              >
                {tpl.isPremium ? 'Pro' : 'Free'}
              </span>
            </div>
            <div className="p-4 flex flex-col flex-1 justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-white">{tpl.name}</h3>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: tpl.accentColor }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{tpl.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setPreview(tpl)} className="btn-glass py-1.5 text-[11px]">
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
                <button onClick={() => navigate(`/editor?template=${tpl.slug}`)} className="btn-primary py-1.5 text-[11px]">
                  Use <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview ? `${preview.name} — Live Preview` : ''}
        subtitle="Previewing with sample demo profile data"
        maxWidth="max-w-5xl"
      >
        {preview && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button onClick={() => navigate(`/editor?template=${preview.slug}`)} className="btn-primary text-xs py-2 px-4">
                Use This Template <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/10 max-h-[65vh] overflow-y-auto">
              <TemplateRenderer templateSlug={preview.slug} portfolio={DEMO_PORTFOLIO} />
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
