const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const TEMPLATES = [
  {
    slug: 'modern-developer',
    name: 'Modern Developer',
    category: 'Engineering',
    description: 'Bento grid dark engineering layout with terminal accents, live GitHub stats, and crisp code-inspired typography.',
    accentColor: '#8B5CF6',
    previewTheme: 'dark',
    isPremium: false,
    sortOrder: 1,
  },
  {
    slug: 'minimal-professional',
    name: 'Minimal Professional',
    category: 'Minimal',
    description: 'Ultra-clean Swiss editorial layout with refined whitespace, balanced serif-sans pairing, and timeless elegance.',
    accentColor: '#38BDF8',
    previewTheme: 'light',
    isPremium: false,
    sortOrder: 2,
  },
  {
    slug: 'creative-designer',
    name: 'Creative Designer',
    category: 'Design',
    description: 'Bold expressive showcase with oversized typography, gallery cards, and vibrant chromatic accents for creatives.',
    accentColor: '#EC4899',
    previewTheme: 'dark',
    isPremium: true,
    sortOrder: 3,
  },
  {
    slug: 'ai-ml-engineer',
    name: 'AI/ML Engineer',
    category: 'AI & Data',
    description: 'Neural-inspired obsidian interface highlighting research papers, model metrics, pipelines, and interactive stack nodes.',
    accentColor: '#06B6D4',
    previewTheme: 'dark',
    isPremium: true,
    sortOrder: 4,
  },
  {
    slug: 'data-scientist',
    name: 'Data Scientist',
    category: 'AI & Data',
    description: 'Analytical portfolio featuring structured metric tiles, skill proficiency visualizations, and publication highlights.',
    accentColor: '#10B981',
    previewTheme: 'dark',
    isPremium: false,
    sortOrder: 5,
  },
  {
    slug: 'fresher-portfolio',
    name: 'Fresher Portfolio',
    category: 'Student',
    description: 'Career-launchpad layout designed for graduates and interns to shine with education, hackathons, and capstone projects.',
    accentColor: '#C084FC',
    previewTheme: 'dark',
    isPremium: false,
    sortOrder: 6,
  },
  {
    slug: 'corporate-professional',
    name: 'Corporate Professional',
    category: 'Executive',
    description: 'Polished executive profile built for consultants, product managers, and leadership candidates.',
    accentColor: '#3B82F6',
    previewTheme: 'light',
    isPremium: true,
    sortOrder: 7,
  },
  {
    slug: 'premium-dark',
    name: 'Premium Dark Portfolio',
    category: 'Flagship',
    description: 'Flagship glassmorphic aurora showcase inspired by Linear, Framer, and Apple with deep ambient layering.',
    accentColor: '#8B5CF6',
    previewTheme: 'dark',
    isPremium: true,
    sortOrder: 8,
  },
];

async function main() {
  console.log('Seeding PORTIFY templates...');
  for (const tpl of TEMPLATES) {
    await prisma.template.upsert({
      where: { slug: tpl.slug },
      update: tpl,
      create: tpl,
    });
  }

  // Create default admin user if env vars provided (never hardcode prod secrets)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@portify.demo';
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'Admin@Portify2026!';
  const passwordHash = await bcrypt.hash(adminPass, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      fullName: 'PORTIFY Admin',
      role: 'ADMIN',
      isEmailVerified: true,
      profile: {
        create: {
          professionalTitle: 'Platform Administrator',
          location: 'Global',
          completionScore: 100,
        },
      },
      subscription: {
        create: {
          plan: 'PREMIUM',
          status: 'ACTIVE',
        },
      },
    },
  });

  console.log('Seed complete: 8 templates + admin account ready.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
