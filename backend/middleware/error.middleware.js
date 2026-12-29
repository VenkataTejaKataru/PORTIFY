const { ZodError } = require('zod');
const env = require('../config/env');

class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }

  // Prisma known errors
  if (err.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
    return res.status(409).json({
      success: false,
      message: `A record with this ${target} already exists.`,
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Requested record was not found.',
    });
  }
  if (err.code === 'P1001' || err.code === 'P1002') {
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please check PostgreSQL and DATABASE_URL.',
    });
  }

  const statusCode = err.statusCode || 500;
  const payload = {
    success: false,
    message: err.isOperational ? err.message : 'Internal server error',
  };

  if (err.details) payload.details = err.details;
  if (env.NODE_ENV === 'development' && !err.isOperational) {
    payload.debug = err.message;
  }

  if (statusCode >= 500) {
    console.error('[PORTIFY API Error]', err);
  }

  return res.status(statusCode).json(payload);
}

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { AppError, notFoundHandler, errorHandler, asyncHandler };
