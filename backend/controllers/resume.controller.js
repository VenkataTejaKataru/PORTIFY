const { z } = require('zod');
const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../middleware/error.middleware');
const { buildResumePdfStream } = require('../services/pdf.service');

const resumeSchema = z.object({
  title: z.string().trim().min(2).max(120),
  templateSlug: z.string().trim().default('ats-classic'),
  portfolioId: z.string().nullable().optional(),
  contentJson: z.record(z.any()),
});

const listResumes = asyncHandler(async (req, res) => {
  const resumes = await prisma.resume.findMany({
    where: { userId: req.user.id },
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ success: true, data: { resumes } });
});

const createResume = asyncHandler(async (req, res) => {
  const data = resumeSchema.parse(req.body);
  const resume = await prisma.resume.create({
    data: { ...data, userId: req.user.id },
  });
  res.status(201).json({ success: true, message: 'Resume saved.', data: { resume } });
});

const updateResume = asyncHandler(async (req, res) => {
  const existing = await prisma.resume.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!existing) throw new AppError('Resume not found.', 404);
  const data = resumeSchema.partial().parse(req.body);
  const resume = await prisma.resume.update({ where: { id: existing.id }, data });
  res.json({ success: true, message: 'Resume updated.', data: { resume } });
});

const deleteResume = asyncHandler(async (req, res) => {
  const existing = await prisma.resume.findFirst({ where: { id: req.params.id, userId: req.user.id } });
  if (!existing) throw new AppError('Resume not found.', 404);
  await prisma.resume.delete({ where: { id: existing.id } });
  res.json({ success: true, message: 'Resume deleted.' });
});

const exportPdf = asyncHandler(async (req, res) => {
  const schema = z.object({
    templateSlug: z.string().default('ats-classic'),
    contentJson: z.record(z.any()),
  });
  const { templateSlug, contentJson } = schema.parse(req.body);
  const filename = `${(contentJson.fullName || 'PORTIFY-Resume').replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const doc = buildResumePdfStream(contentJson, templateSlug);
  doc.pipe(res);
});

module.exports = { listResumes, createResume, updateResume, deleteResume, exportPdf };
