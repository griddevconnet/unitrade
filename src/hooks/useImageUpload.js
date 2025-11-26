import { useState } from 'react';
import { uploadImage, getImageUrl, deleteImage } from '../firebase/image-service';

export const useImageUpload = (type = 'product') => {
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleImageUpload = async (file) => {
    try {
      setUploading(true);
      setError(null);
      
      if (!file) {
        throw new Error('No file selected');
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please upload an image file');
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image size should be less than 5MB');
      }

      // Upload the image
      const result = await uploadImage(file, `images/${type}`);
      setImage(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const handleImageDelete = async () => {
    try {
      if (image?.path) {
        await deleteImage(image.path);
        setImage(null);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
    image,
    uploading,
    error,
    handleImageUpload,
    handleImageDelete,
    getImageUrl: async (path) => {
      if (!path) return null;
      return await getImageUrl(path);
    }
  };
};
