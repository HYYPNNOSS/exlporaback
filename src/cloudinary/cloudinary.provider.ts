import { v2 as cloudinary } from 'cloudinary';

export const CloudinaryProvider = {
  provide: 'CLOUDINARY',
  useFactory: () => {
    return cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'mock_cloud',
      api_key: process.env.CLOUDINARY_API_KEY || 'mock_key',
      api_secret: process.env.CLOUDINARY_API_SECRET || 'mock_secret',
    });
  },
};
