const slugify = require('slugify');
const crypto = require('crypto');
const { z } = require('zod');
const prisma = require('../config/prisma');
const env = require('../config/env');
const { AppError, asyncHandler } = require('../middleware/error.middleware');
const { generateQrDataUrl } = require('../services/qrcode.service');

const optUrl = z.string().url().or(z.literal('')).nullable().optional();

const portfolioPayloadSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(80).optional(),
  templateSlug: z.string().trim().min(2).max(60).default('modern-developer'),
  fullName: z.string().trim().min(1).max(120),
  professionalTitle: z.string().trim().min(1).max(140),
  profileImageUrl: optUrl,
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  aboutMe: z.string().trim().max(4000).nullable().optional(),
  headline: z.string().trim().max(240).nullable().optional(),
  linkedinUrl: optUrl,
  githubUrl: optUrl,
  instagramUrl: optUrl,
  twitterUrl: optUrl,
  websiteUrl: optUrl,
  themeConfig: z.record(z.any()).nullable().optional(),
  sectionOrder: z.array(z.string()).optional(),
  hiddenSections: z.array(z.string()).optional(),
  seoTitle: z.string().trim().max(160).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
  education: z.array(z.object({
    degree: z.string().min(1),
    college: z.string().min(1),
    university: z.string().nullable().optional(),
    graduationYear: z.string().min(1),
    cgpa: z.string().nullable().optional(),
    achievements: z.string().nullable().optional(),
  })).optional(),
  skills: z.array(z.object({
    name: z.string().min(1),
    category: z.enum(['LANGUAGE', 'FRAMEWORK', 'DATABASE', 'TOOL', 'TECHNICAL', 'SOFT']).default('TECHNICAL'),
    proficiency: z.number().min(1).max(100).default(80),
  })).optional(),
  experiences: z.array(z.object({
    company: z.string().min(1),
    jobTitle: z.string().min(1),
    employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE']).default('FULL_TIME'),
    duration: z.string().min(1),
    location: z.string().nullable().optional(),
    responsibilities: z.string().min(1),
    isInternship: z.boolean().default(false),
  })).optional(),
  projects: z.array(z.object({
    name: z.string().min(1),
    description: z.string().min(1),
    technologies: z.array(z.string()).default([]),
    githubUrl: optUrl,
    liveDemoUrl: optUrl,
    imageUrls: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
  })).optional(),
  certifications: z.array(z.object({
    name: z.string().min(1),
    issuingOrganization: z.string().min(1),
    date: z.string().min(1),
    credentialUrl: optUrl,
  })).optional(),
  achievements: z.array(z.object({
    title: z.string().min(1),
    category: z.string().default('Award'),
    description: z.string().nullable().optional(),
    date: z.string().nullable().optional(),
  })).optional(),
});

const fullInclude = {
  education: { orderBy: { sortOrder: 'asc' } },
  skills: { orderBy: { sortOrder: 'asc' } },
  experiences: { orderBy: { sortOrder: 'asc' } },
  projects: { orderBy: { sortOrder: 'asc' } },
  certifications: { orderBy: { sortOrder: 'asc' } },
  achievements: { orderBy: { sortOrder: 'asc' } },
};

async function buildUniqueSlug(baseText, excludeId = null) {
  const clean = slugify(baseText || 'portfolio', { lower: true, strict: true }) || 'portfolio';
  let candidate = clean;
  let counter = 1;
  while (true) {
    const existing = await prisma.portfolio.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    counter += 1;
    candidate = `${clean}-${counter}`;
  }
}

const listMine = asyncHandler(async (req, res) => {
  const portfolios = await prisma.portfolio.findMany({
    where: { userId: req.user.id },
    include: fullInclude,
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ success: true, data: { portfolios } });
});

const getById = asyncHandler(async (req, res) => {
  const portfolio = await prisma.portfolio.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: fullInclude,
  });
  if (!portfolio) throw new AppError('Portfolio not found.', 404);
  res.json({ success: true, data: { portfolio } });
});

const create = asyncHandler(async (req, res) => {
  const data = portfolioPayloadSchema.parse(req.body);
  const slug = await buildUniqueSlug(data.slug || data.title || data.fullName);
  const tpl = await prisma.template.findUnique({ where: { slug: data.templateSlug }, select: { id: true } });

  const portfolio = await prisma.portfolio.create({
    data: {
      userId: req.user.id,
      templateId: tpl?.id || null,
      templateSlug: data.templateSlug,
      title: data.title,
      slug,
      fullName: data.fullName,
      professionalTitle: data.professionalTitle,
      profileImageUrl: data.profileImageUrl || null,
      email: data.email,
      phone: data.phone || null,
      location: data.location || null,
      aboutMe: data.aboutMe || null,
      headline: data.headline || null,
      linkedinUrl: data.linkedinUrl || null,
      githubUrl: data.githubUrl || null,
      instagramUrl: data.instagramUrl || null,
      twitterUrl: data.twitterUrl || null,
      websiteUrl: data.websiteUrl || null,
      themeConfig: data.themeConfig || {},
      sectionOrder: data.sectionOrder,
      hiddenSections: data.hiddenSections || [],
      seoTitle: data.seoTitle || `${data.fullName} — ${data.professionalTitle}`,
      seoDescription: data.seoDescription || (data.aboutMe || '').slice(0, 160),
      education: { create: (data.education || []).map((e, i) => ({ ...e, sortOrder: i })) },
      skills: { create: (data.skills || []).map((s, i) => ({ ...s, sortOrder: i })) },
      experiences: { create: (data.experiences || []).map((e, i) => ({ ...e, sortOrder: i })) },
      projects: { create: (data.projects || []).map((p, i) => ({ ...p, sortOrder: i })) },
      certifications: { create: (data.certifications || []).map((c, i) => ({ ...c, sortOrder: i })) },
      achievements: { create: (data.achievements || []).map((a, i) => ({ ...a, sortOrder: i })) },
    },
    include: fullInclude,
  });

  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'PORTFOLIO_CREATED', entityType: 'Portfolio', entityId: portfolio.id, metadata: { title: portfolio.title } },
  });

  res.status(201).json({ success: true, message: 'Portfolio created.', data: { portfolio } });
});

const update = asyncHandler(async (req, res) => {
  const existing = await prisma.portfolio.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) throw new AppError('Portfolio not found.', 404);

  const data = portfolioPayloadSchema.partial().parse(req.body);
  const updateData = {};

  const scalarKeys = [
    'title', 'templateSlug', 'fullName', 'professionalTitle', 'profileImageUrl',
    'email', 'phone', 'location', 'aboutMe', 'headline', 'linkedinUrl', 'githubUrl',
    'instagramUrl', 'twitterUrl', 'websiteUrl', 'themeConfig', 'sectionOrder',
    'hiddenSections', 'seoTitle', 'seoDescription',
  ];
  for (const k of scalarKeys) {
    if (data[k] !== undefined) updateData[k] = data[k];
  }

  if (data.slug && data.slug !== existing.slug) {
    updateData.slug = await buildUniqueSlug(data.slug, existing.id);
  }
  if (data.templateSlug) {
    const tpl = await prisma.template.findUnique({ where: { slug: data.templateSlug }, select: { id: true } });
    updateData.templateId = tpl?.id || null;
  }

  await prisma.$transaction(async (tx) => {
    if (data.education) {
      await tx.education.deleteMany({ where: { portfolioId: existing.id } });
      if (data.education.length) {
        await tx.education.createMany({ data: data.education.map((e, i) => ({ ...e, portfolioId: existing.id, sortOrder: i })) });
      }
    }
    if (data.skills) {
      await tx.skill.deleteMany({ where: { portfolioId: existing.id } });
      if (data.skills.length) {
        await tx.skill.createMany({ data: data.skills.map((s, i) => ({ ...s, portfolioId: existing.id, sortOrder: i })) });
      }
    }
    if (data.experiences) {
      await tx.experience.deleteMany({ where: { portfolioId: existing.id } });
      if (data.experiences.length) {
        await tx.experience.createMany({ data: data.experiences.map((e, i) => ({ ...e, portfolioId: existing.id, sortOrder: i })) });
      }
    }
    if (data.projects) {
      await tx.project.deleteMany({ where: { portfolioId: existing.id } });
      if (data.projects.length) {
        await tx.project.createMany({ data: data.projects.map((p, i) => ({ ...p, portfolioId: existing.id, sortOrder: i })) });
      }
    }
    if (data.certifications) {
      await tx.certification.deleteMany({ where: { portfolioId: existing.id } });
      if (data.certifications.length) {
        await tx.certification.createMany({ data: data.certifications.map((c, i) => ({ ...c, portfolioId: existing.id, sortOrder: i })) });
      }
    }
    if (data.achievements) {
      await tx.achievement.deleteMany({ where: { portfolioId: existing.id } });
      if (data.achievements.length) {
        await tx.achievement.createMany({ data: data.achievements.map((a, i) => ({ ...a, portfolioId: existing.id, sortOrder: i })) });
      }
    }

    await tx.portfolio.update({ where: { id: existing.id }, data: updateData });
  });

  const portfolio = await prisma.portfolio.findUnique({ where: { id: existing.id }, include: fullInclude });
  res.json({ success: true, message: 'Portfolio saved.', data: { portfolio } });
});

const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.portfolio.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) throw new AppError('Portfolio not found.', 404);

  await prisma.portfolio.delete({ where: { id: existing.id } });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'PORTFOLIO_DELETED', entityType: 'Portfolio', entityId: existing.id },
  });

  res.json({ success: true, message: 'Portfolio deleted.' });
});

const togglePublish = asyncHandler(async (req, res) => {
  const existing = await prisma.portfolio.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) throw new AppError('Portfolio not found.', 404);

  const shouldPublish = typeof req.body.isPublished === 'boolean' ? req.body.isPublished : !existing.isPublished;
  const publicUrl = `${env.PUBLIC_APP_URL}/p/${existing.slug}`;
  const qrCodeDataUrl = shouldPublish ? await generateQrDataUrl(publicUrl) : existing.qrCodeDataUrl;

  const portfolio = await prisma.portfolio.update({
    where: { id: existing.id },
    data: {
      isPublished: shouldPublish,
      publishedAt: shouldPublish ? new Date() : existing.publishedAt,
      qrCodeDataUrl,
    },
    include: fullInclude,
  });

  await prisma.activityLog.create({
    data: {
      userId: req.user.id,
      action: shouldPublish ? 'PORTFOLIO_PUBLISHED' : 'PORTFOLIO_UNPUBLISHED',
      entityType: 'Portfolio',
      entityId: portfolio.id,
    },
  });

  res.json({
    success: true,
    message: shouldPublish ? 'Portfolio published!' : 'Portfolio unpublished.',
    data: { portfolio, publicUrl },
  });
});

const checkSlug = asyncHandler(async (req, res) => {
  const raw = String(req.query.slug || '').trim();
  const clean = slugify(raw, { lower: true, strict: true });
  if (!clean) return res.json({ success: true, data: { available: false, normalized: '' } });
  const existing = await prisma.portfolio.findUnique({ where: { slug: clean }, select: { id: true } });
  const excludeId = req.query.excludeId || null;
  const available = !existing || existing.id === excludeId;
  res.json({ success: true, data: { available, normalized: clean } });
});

const getPublicBySlug = asyncHandler(async (req, res) => {
  const portfolio = await prisma.portfolio.findUnique({
    where: { slug: req.params.slug },
    include: fullInclude,
  });
  if (!portfolio || !portfolio.isPublished) {
    throw new AppError('This portfolio is not published or does not exist.', 404);
  }

  // Real analytics tracking (privacy-preserving visitor hash)
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const ua = req.headers['user-agent'] || '';
  const visitorHash = crypto.createHash('sha256').update(`${ip}|${ua}|${new Date().toISOString().slice(0, 10)}`).digest('hex').slice(0, 16);
  const device = /mobile/i.test(ua) ? 'Mobile' : /tablet|ipad/i.test(ua) ? 'Tablet' : 'Desktop';
  const rawRef = req.headers.referer || req.query.ref || '';
  let referrer = 'Direct';
  if (rawRef) {
    try {
      referrer = new URL(rawRef).hostname.replace(/^www\./, '');
    } catch {
      referrer = String(rawRef).slice(0, 40);
    }
  }

  await Promise.all([
    prisma.portfolio.update({ where: { id: portfolio.id }, data: { viewCount: { increment: 1 } } }),
    prisma.analytics.create({
      data: {
        portfolioId: portfolio.id,
        eventType: 'PORTFOLIO_VIEW',
        visitorHash,
        referrer,
        userAgent: ua.slice(0, 200),
        device,
      },
    }),
  ]).catch(() => {});

  res.json({ success: true, data: { portfolio } });
});

module.exports = { listMine, getById, create, update, remove, togglePublish, checkSlug, getPublicBySlug };
