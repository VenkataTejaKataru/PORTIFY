const cloudinary = require('../config/cloudinary');
const env = require('../config/env');
const { AppError } = require('../middleware/error.middleware');

async function uploadImageBuffer(buffer, folder = 'portify') {
  if (!env.isCloudinaryConfigured) {
    throw new AppError(
      'Cloudinary is not configured on the server. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.',
      503,
      { code: 'CLOUDINARY_NOT_CONFIGURED' }
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto', width: 1600, crop: 'limit' }],
      },
      (error, result) => {
        if (error) return reject(new AppError('Image upload failed. Please try again.', 502));
        return resolve({ url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height });
      }
    );
    stream.end(buffer);
  });
}

module.exports = { uploadImageBuffer };
