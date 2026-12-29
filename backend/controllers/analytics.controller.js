const { z } = require('zod');
const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../middleware/error.middleware');

const getOverview = asyncHandler(async (req, res) => {
  const portfolios = await prisma.portfolio.findMany({
    where: { userId: req.user.id },
    select: { id: true, title: true, slug: true, isPublished: true, viewCount: true },
  });
  const portfolioIds = portfolios.map((p) => p.id);

  if (portfolioIds.length === 0) {
    return res.json({
      success: true,
      data: {
        summary: { totalViews: 0, uniqueVisitors: 0, publishedCount: 0, projectClicks: 0 },
        trend: [],
        topProjects: [],
        referrers: [],
        devices: [],
        hasRealData: false,
      },
    });
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const events = await prisma.analytics.findMany({
    where: { portfolioId: { in: portfolioIds }, createdAt: { gte: thirtyDaysAgo } },
    include: { project: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'asc' },
  });

  const uniqueHashes = new Set();
  const dailyMap = {};
  const referrerMap = {};
  const deviceMap = {};
  const projectMap = {};
  let projectClicks = 0;

  for (const ev of events) {
    if (ev.visitorHash) uniqueHashes.add(ev.visitorHash);
    const day = ev.createdAt.toISOString().slice(0, 10);
    if (!dailyMap[day]) dailyMap[day] = { date: day, views: 0, clicks: 0 };
    if (ev.eventType === 'PORTFOLIO_VIEW') dailyMap[day].views += 1;
    if (ev.eventType === 'PROJECT_CLICK') {
      dailyMap[day].clicks += 1;
      projectClicks += 1;
      if (ev.project?.name) {
        projectMap[ev.project.name] = (projectMap[ev.project.name] || 0) + 1;
      }
    }
    const ref = ev.referrer || 'Direct';
    referrerMap[ref] = (referrerMap[ref] || 0) + 1;
    const dev = ev.device || 'Desktop';
    deviceMap[dev] = (deviceMap[dev] || 0) + 1;
  }

  const totalViews = portfolios.reduce((acc, p) => acc + p.viewCount, 0);
  const publishedCount = portfolios.filter((p) => p.isPublished).length;

  res.json({
    success: true,
    data: {
      summary: { totalViews, uniqueVisitors: uniqueHashes.size, publishedCount, projectClicks },
      trend: Object.values(dailyMap),
      topProjects: Object.entries(projectMap).map(([name, clicks]) => ({ name, clicks })).sort((a, b) => b.clicks - a.clicks).slice(0, 6),
      referrers: Object.entries(referrerMap).map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count).slice(0, 6),
      devices: Object.entries(deviceMap).map(([device, count]) => ({ device, count })),
      hasRealData: events.length > 0,
    },
  });
});

const trackPublicEvent = asyncHandler(async (req, res) => {
  const schema = z.object({
    portfolioSlug: z.string().min(1),
    eventType: z.enum(['PROJECT_CLICK', 'RESUME_DOWNLOAD', 'CONTACT_CLICK', 'QR_SCAN']),
    projectId: z.string().optional(),
  });
  const data = schema.parse(req.body);
  const portfolio = await prisma.portfolio.findUnique({ where: { slug: data.portfolioSlug }, select: { id: true, isPublished: true } });
  if (!portfolio || !portfolio.isPublished) throw new AppError('Portfolio not found', 404);

  const ua = req.headers['user-agent'] || '';
  const device = /mobile/i.test(ua) ? 'Mobile' : 'Desktop';

  await prisma.analytics.create({
    data: {
      portfolioId: portfolio.id,
      projectId: data.projectId || null,
      eventType: data.eventType,
      device,
      userAgent: ua.slice(0, 200),
    },
  });

  if (data.eventType === 'PROJECT_CLICK' && data.projectId) {
    await prisma.project.update({ where: { id: data.projectId }, data: { clickCount: { increment: 1 } } }).catch(() => {});
  }

  res.status(201).json({ success: true });
});

const getRecentActivity = asyncHandler(async (req, res) => {
  const logs = await prisma.activityLog.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 15,
  });
  res.json({ success: true, data: { activities: logs } });
});

module.exports = { getOverview, trackPublicEvent, getRecentActivity };
