import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import dotenv from 'dotenv';

dotenv.config();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Cấu hình lưu trữ cho Multer (có thể truyền folder động)
export const storage = (folderName: string) => new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req: any, file: any) => {
    return {
      folder: folderName,
      format: 'png',
      public_id: file.fieldname + '-' + Date.now(),
    };
  },
} as any);

/**
 * Upload a file to Cloudinary
 * @param {string} fileBuffer - The file buffer or base64 string
 * @param {string} folder - The folder to store the image in
 */
export const uploadToCloudinary = (fileBuffer: any, folder: string = 'cosmetic-eco'): Promise<any> => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            {
                resource_type: 'auto',
                folder: folder,
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        ).end(fileBuffer);
    });
};

/**
 * Delete a file from Cloudinary
 * @param {string} publicId - The public ID of the image
 */
export const deleteFromCloudinary = (publicId: string): Promise<any> => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.destroy(publicId, (error, result) => {
            if (error) return reject(error);
            resolve(result);
        });
    });
};

export default cloudinary;
