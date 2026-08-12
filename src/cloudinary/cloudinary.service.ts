import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
const streamifier = require('streamifier');

@Injectable()
export class CloudinaryService {
  uploadImage(file: Express.Multer.File): Promise<any> {
    return new Promise((resolve, reject) => {
      // Mock for development if no keys are provided
      if (!process.env.CLOUDINARY_CLOUD_NAME) {
        return resolve({ secure_url: 'https://via.placeholder.com/400x300?text=Mock+Image' });
      }

      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'explora' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        },
      );
      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
  }
}
