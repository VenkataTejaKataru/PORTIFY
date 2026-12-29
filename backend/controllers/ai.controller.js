const { z } = require('zod');
const env = require('../config/env');
const { asyncHandler } = require('../middleware/error.middleware');
const { generateAiContent } = require('../services/ai.service');

const aiRequestSchema = z.object({
  task: z.enum([
    'about_me',
    'headline',
    'improve_project',
    'rewrite_experience',
    'suggest_skills',
    'fix_grammar',
    'professional_summary',
    'portfolio_review',
  ]),
  title: z.string().max(200).optional(),
  name: z.string().max(120).optional(),
  skills: z.string().max(1000).optional(),
  input: z.string().max(4000).optional(),
  tone: z.string().max(80).optional(),
});

const getStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      configured: env.isAiConfigured,
      provider: env.OPENAI_API_KEY ? 'openai' : env.GEMINI_API_KEY ? 'gemini' : null,
    },
  });
});

const generate = asyncHandler(async (req, res) => {
  const payload = aiRequestSchema.parse(req.body);
  const result = await generateAiContent(payload);
  res.json({ success: true, data: result });
});

module.exports = { getStatus, generate };
