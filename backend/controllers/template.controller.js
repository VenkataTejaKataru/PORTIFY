const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../middleware/error.middleware');

const listTemplates = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const where = { isActive: true };
  if (category && category !== 'All') where.category = String(category);

  const templates = await prisma.template.findMany({
    where,
    orderBy: { sortOrder: 'asc' },
  });
  res.json({ success: true, data: { templates } });
});

const getTemplateBySlug = asyncHandler(async (req, res) => {
  const template = await prisma.template.findUnique({ where: { slug: req.params.slug } });
  if (!template) throw new AppError('Template not found.', 404);
  res.json({ success: true, data: { template } });
});

module.exports = { listTemplates, getTemplateBySlug };
