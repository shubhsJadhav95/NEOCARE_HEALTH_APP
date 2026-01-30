/**
 * ============================================
 * CLOUDINARY IMAGE UPLOAD - External Service
 * ============================================
 * 
 * WHAT THIS FILE DOES:
 * This utility function uploads images to Cloudinary (image hosting service).
 * It's used for uploading user profile photos and other images.
 * 
 * EXTERNAL SERVICE CONNECTION:
 * ⚡ CLOUDINARY API: https://api.cloudinary.com
 * - This is NOT our backend - it's a third-party image hosting service
 * - Used for: Storing user profile photos, medical images, etc.
 * - Returns: URL of uploaded image (stored in Cloudinary's CDN)
 * 
 * HOW IT WORKS:
 * 1. Function receives image file from user
 * 2. Creates FormData with file and Cloudinary credentials
 * 3. POST request sent to Cloudinary API
 * 4. Cloudinary stores image and returns URL
 * 5. URL is saved to our backend database
 * 
 * CONFIGURATION:
 * - cloud_name: Your Cloudinary cloud name (from .env file)
 * - upload_preset: Upload preset for unsigned uploads (from .env file)
 * 
 * USAGE:
 * import uploadImageToCloudinary from './utils/uploadCloudinary';
 * const result = await uploadImageToCloudinary(imageFile);
 * const imageUrl = result.url; // Use this URL in your app
 */

const cloud_name = import.meta.env.VITE_CLOUD_NAME;
const upload_preset = import.meta.env.VITE_UPLOAD_PRESET;

/**
 * Uploads an image file to Cloudinary image hosting service
 * 
 * ⚡ EXTERNAL API CALL: POST to Cloudinary
 * - URL: https://api.cloudinary.com/v1_1/{cloud_name}/image/upload
 * - Method: POST
 * - Content-Type: multipart/form-data
 * - Sends: image file + upload preset + cloud name
 * - Returns: Image data with URL
 * 
 * @param {File} file - The image file to upload
 * @returns {Promise<Object>} - Cloudinary response with image URL
 */
const uploadImageToCloudinary = async (file) => {
  // Create FormData to send file
  const uploadData = new FormData();

  // Append file and Cloudinary configuration
  uploadData.append("file", file);
  uploadData.append("upload_preset", upload_preset);
  uploadData.append("cloud_name", cloud_name);

  // ⚡ EXTERNAL API CALL: POST request to Cloudinary
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`,
    {
      method: "post",
      body: uploadData,
    }
  );

  // Parse response and return image data (includes URL)
  const data = await res.json();
  return data;
};

export default uploadImageToCloudinary;
