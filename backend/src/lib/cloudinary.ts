import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

/**
 * Uploads a file buffer to Cloudinary and returns the secure URL.
 * @param resourceType 'image' (default) or 'raw' (for PDFs, etc.)
 */
export const uploadToCloudinary = (
  buffer: Buffer,
  folder: string = 'ayurved-orders',
  resourceType: 'image' | 'raw' | 'auto' = 'image'
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const opts: Record<string, any> = { folder, resource_type: resourceType };
    if (resourceType === 'image') {
      opts.quality    = 'auto';
      opts.fetch_format = 'auto';
    }
    const stream = cloudinary.uploader.upload_stream(
      opts,
      (error, result) => {
        if (error || !result) return reject(error ?? new Error('Upload failed'));
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};
