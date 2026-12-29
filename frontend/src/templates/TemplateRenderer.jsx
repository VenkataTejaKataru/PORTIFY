import { ModernDeveloperTemplate, MinimalProfessionalTemplate } from './DeveloperAndMinimal';
import { CreativeDesignerTemplate, AiMlEngineerTemplate } from './CreativeAndAi';
import { DataScientistTemplate, FresherPortfolioTemplate } from './DataAndFresher';
import { CorporateProfessionalTemplate, PremiumDarkTemplate } from './CorporateAndPremium';

const TEMPLATE_MAP = {
  'modern-developer': ModernDeveloperTemplate,
  'minimal-professional': MinimalProfessionalTemplate,
  'creative-designer': CreativeDesignerTemplate,
  'ai-ml-engineer': AiMlEngineerTemplate,
  'data-scientist': DataScientistTemplate,
  'fresher-portfolio': FresherPortfolioTemplate,
  'corporate-professional': CorporateProfessionalTemplate,
  'premium-dark': PremiumDarkTemplate,
};

export function TemplateRenderer({ templateSlug, portfolio, onProjectClick }) {
  const Component = TEMPLATE_MAP[templateSlug || portfolio?.templateSlug] || PremiumDarkTemplate;
  return <Component portfolio={portfolio} onProjectClick={onProjectClick} />;
}
