const multer = require('multer');
const { AppError } = require('./error.middleware');

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, WebP, and GIF images are allowed.', 400));
    }
    cb(null, true);
  },
});

module.exports = { upload };
