const { z } = require('zod');
const prisma = require('../config/prisma');
const { asyncHandler } = require('../middleware/error.middleware');

const getStats = asyncHandler(async (_req, res) => {
  const [totalUsers, totalPortfolios, publishedPortfolios, totalTemplates, viewsAgg, planCounts] = await Promise.all([
    prisma.user.count(),
    prisma.portfolio.count(),
    prisma.portfolio.count({ where: { isPublished: true } }),
    prisma.template.count(),
    prisma.portfolio.aggregate({ _sum: { viewCount: true } }),
    prisma.subscription.groupBy({ by: ['plan'], _count: { plan: true } }),
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalPortfolios,
      publishedPortfolios,
      totalTemplates,
      totalViews: viewsAgg._sum.viewCount || 0,
      planBreakdown: planCounts.map((p) => ({ plan: p.plan, count: p._count.plan })),
    },
  });
});

const listUsers = asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      isEmailVerified: true,
      createdAt: true,
      lastLoginAt: true,
      subscription: { select: { plan: true, status: true } },
      _count: { select: { portfolios: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ success: true, data: { users } });
});

const updateUserRoleOrPlan = asyncHandler(async (req, res) => {
  const schema = z.object({
    role: z.enum(['USER', 'ADMIN']).optional(),
    plan: z.enum(['FREE', 'PRO', 'PREMIUM']).optional(),
    status: z.enum(['ACTIVE', 'CANCELED', 'PAST_DUE', 'TRIALING']).optional(),
  });
  const data = schema.parse(req.body);
  const userId = req.params.id;

  if (data.role) {
    await prisma.user.update({ where: { id: userId }, data: { role: data.role } });
  }
  if (data.plan || data.status) {
    await prisma.subscription.upsert({
      where: { userId },
      create: { userId, plan: data.plan || 'FREE', status: data.status || 'ACTIVE' },
      update: { ...(data.plan ? { plan: data.plan } : {}), ...(data.status ? { status: data.status } : {}) },
    });
  }

  res.json({ success: true, message: 'User updated.' });
});

const listPortfolios = asyncHandler(async (_req, res) => {
  const portfolios = await prisma.portfolio.findMany({
    include: { user: { select: { fullName: true, email: true } } },
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });
  res.json({ success: true, data: { portfolios } });
});

const updateTemplate = asyncHandler(async (req, res) => {
  const schema = z.object({
    name: z.string().min(2).optional(),
    category: z.string().min(2).optional(),
    description: z.string().min(5).optional(),
    isPremium: z.boolean().optional(),
    isActive: z.boolean().optional(),
  });
  const data = schema.parse(req.body);
  const template = await prisma.template.update({ where: { id: req.params.id }, data });
  res.json({ success: true, message: 'Template updated.', data: { template } });
});

const listActivityLogs = asyncHandler(async (_req, res) => {
  const logs = await prisma.activityLog.findMany({
    include: { user: { select: { fullName: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ success: true, data: { logs } });
});

module.exports = { getStats, listUsers, updateUserRoleOrPlan, listPortfolios, updateTemplate, listActivityLogs };
