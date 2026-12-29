const { AppError, asyncHandler } = require('../middleware/error.middleware');
const { fetchGitHubProfile } = require('../services/github.service');
const { uploadImageBuffer } = require('../services/upload.service');
const env = require('../config/env');

const importGitHub = asyncHandler(async (req, res) => {
  const data = await fetchGitHubProfile(req.params.username);
  res.json({ success: true, data });
});

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No image file uploaded.', 400);
  }
  const uploaded = await uploadImageBuffer(req.file.buffer, `portify/${req.user.id}`);
  res.status(201).json({ success: true, message: 'Image uploaded.', data: uploaded });
});

const integrationStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      aiConfigured: env.isAiConfigured,
      cloudinaryConfigured: env.isCloudinaryConfigured,
      smtpConfigured: env.isSmtpConfigured,
      githubTokenConfigured: Boolean(env.GITHUB_TOKEN),
    },
  });
});

module.exports = { importGitHub, uploadImage, integrationStatus };
