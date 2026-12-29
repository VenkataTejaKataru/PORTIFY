const bcrypt = require('bcryptjs');
const { z } = require('zod');
const prisma = require('../config/prisma');
const { AppError, asyncHandler } = require('../middleware/error.middleware');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  generateRandomToken,
} = require('../services/token.service');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/email.service');

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must include an uppercase letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  avatarUrl: z.string().url().or(z.literal('')).optional(),
  professionalTitle: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  phone: z.string().trim().max(40).optional(),
  location: z.string().trim().max(120).optional(),
  githubUrl: z.string().url().or(z.literal('')).optional(),
  linkedinUrl: z.string().url().or(z.literal('')).optional(),
  instagramUrl: z.string().url().or(z.literal('')).optional(),
  twitterUrl: z.string().url().or(z.literal('')).optional(),
  websiteUrl: z.string().url().or(z.literal('')).optional(),
  availability: z.string().trim().max(80).optional(),
});

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    profile: user.profile || null,
    subscription: user.subscription || { plan: 'FREE', status: 'ACTIVE' },
  };
}

function calcProfileCompletion(user, profile) {
  const fields = [
    user?.fullName,
    user?.avatarUrl,
    profile?.professionalTitle,
    profile?.bio,
    profile?.phone,
    profile?.location,
    profile?.githubUrl,
    profile?.linkedinUrl,
    profile?.websiteUrl,
  ];
  const filled = fields.filter((f) => Boolean(f && String(f).trim())).length;
  return Math.round((filled / fields.length) * 100);
}

const signup = asyncHandler(async (req, res) => {
  const data = signupSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const rawVerifyToken = generateRandomToken();
  const verifyExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const user = await prisma.user.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      emailVerifyToken: hashToken(rawVerifyToken),
      emailVerifyExpiry: verifyExpiry,
      profile: { create: { completionScore: 15 } },
      subscription: { create: { plan: 'FREE', status: 'ACTIVE' } },
    },
    include: { profile: true, subscription: true },
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: hashToken(refreshToken), lastLoginAt: new Date() },
  });

  await prisma.activityLog.create({
    data: { userId: user.id, action: 'USER_SIGNUP', entityType: 'User', entityId: user.id },
  });

  const emailStatus = await sendVerificationEmail(user, rawVerifyToken).catch(() => ({ delivered: false }));

  res.status(201).json({
    success: true,
    message: emailStatus.delivered
      ? 'Account created! Please check your email to verify your address.'
      : 'Account created successfully! (Email delivery is disabled until SMTP is configured.)',
    data: {
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
      emailVerificationSent: emailStatus.delivered,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({
    where: { email: data.email },
    include: { profile: true, subscription: true },
  });

  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: hashToken(refreshToken), lastLoginAt: new Date() },
  });

  await prisma.activityLog.create({
    data: { userId: user.id, action: 'USER_LOGIN', entityType: 'User', entityId: user.id },
  });

  res.json({
    success: true,
    message: 'Welcome back!',
    data: { user: sanitizeUser(user), accessToken, refreshToken },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = z.object({ refreshToken: z.string().min(1) }).parse(req.body);
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    include: { profile: true, subscription: true },
  });

  if (!user || user.refreshTokenHash !== hashToken(refreshToken)) {
    throw new AppError('Refresh token revoked or unrecognized.', 401);
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: hashToken(newRefreshToken) },
  });

  res.json({
    success: true,
    data: { accessToken: newAccessToken, refreshToken: newRefreshToken, user: sanitizeUser(user) },
  });
});

const logout = asyncHandler(async (req, res) => {
  await prisma.user.update({
    where: { id: req.user.id },
    data: { refreshTokenHash: null },
  });
  res.json({ success: true, message: 'Logged out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { profile: true, subscription: true },
  });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: { user: sanitizeUser(user) } });
});

const updateProfile = asyncHandler(async (req, res) => {
  const data = profileUpdateSchema.parse(req.body);
  const userFields = {};
  if (data.fullName !== undefined) userFields.fullName = data.fullName;
  if (data.avatarUrl !== undefined) userFields.avatarUrl = data.avatarUrl || null;

  const profileFields = {};
  const keys = [
    'professionalTitle',
    'bio',
    'phone',
    'location',
    'githubUrl',
    'linkedinUrl',
    'instagramUrl',
    'twitterUrl',
    'websiteUrl',
    'availability',
  ];
  for (const k of keys) {
    if (data[k] !== undefined) profileFields[k] = data[k] || null;
  }

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...userFields,
      profile: {
        upsert: {
          create: profileFields,
          update: profileFields,
        },
      },
    },
    include: { profile: true, subscription: true },
  });

  const score = calcProfileCompletion(updated, updated.profile);
  const finalProfile = await prisma.profile.update({
    where: { userId: updated.id },
    data: { completionScore: score },
  });
  updated.profile = finalProfile;

  res.json({ success: true, message: 'Profile updated.', data: { user: sanitizeUser(updated) } });
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = z.object({ token: z.string().min(1) }).parse(req.body);
  const hashed = hashToken(token);
  const user = await prisma.user.findFirst({
    where: { emailVerifyToken: hashed, emailVerifyExpiry: { gt: new Date() } },
  });

  if (!user) {
    throw new AppError('Verification link is invalid or has expired.', 400);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerifyToken: null, emailVerifyExpiry: null },
  });

  res.json({ success: true, message: 'Email verified successfully!' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = z.object({ email: z.string().trim().email().toLowerCase() }).parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const rawToken = generateRandomToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: hashToken(rawToken),
        passwordResetExpiry: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await sendPasswordResetEmail(user, rawToken).catch(() => {});
  }

  // Always return generic message to prevent email enumeration
  res.json({
    success: true,
    message: 'If an account matches that email, a password reset link has been sent.',
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const schema = z.object({
    token: z.string().min(1),
    password: z
      .string()
      .min(8)
      .regex(/[A-Z]/, 'Must include an uppercase letter')
      .regex(/[0-9]/, 'Must include a number'),
  });
  const { token, password } = schema.parse(req.body);
  const hashed = hashToken(token);

  const user = await prisma.user.findFirst({
    where: { passwordResetToken: hashed, passwordResetExpiry: { gt: new Date() } },
  });

  if (!user) {
    throw new AppError('Password reset link is invalid or has expired.', 400);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpiry: null,
      refreshTokenHash: null,
    },
  });

  res.json({ success: true, message: 'Password reset successful. Please log in with your new password.' });
});

module.exports = {
  signup,
  login,
  refresh,
  logout,
  me,
  updateProfile,
  verifyEmail,
  forgotPassword,
  resetPassword,
};
