import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './config';

export const uploadImage = async (file, folder = 'images') => {
  try {
    // Create a unique filename using timestamp and original name
    const fileName = `${Date.now()}_${file.name}`;
    const storageRef = ref(storage, `${folder}/${fileName}`);
    
    // Upload the file
    await uploadBytes(storageRef, file);
    
    // Get the download URL
    const url = await getDownloadURL(storageRef);
    
    return {
      url,
      path: `${folder}/${fileName}`
    };
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

export const getImageUrl = async (path) => {
  try {
    if (!path) return null;
    
    // If path is already a URL, return it
    if (path.startsWith('http')) return path;
    
    const storageRef = ref(storage, path);
    return await getDownloadURL(storageRef);
  } catch (error) {
    console.error('Error getting image URL:', error);
    return null;
  }
};

export const deleteImage = async (path) => {
  try {
    if (!path) return;
    
    // If path is a URL, extract the storage path
    if (path.startsWith('http')) {
      // Extract the path from the URL
      const urlPath = path.split('/o/')[1];
      if (urlPath) {
        const storagePath = urlPath.split('?')[0];
        path = decodeURIComponent(storagePath);
      }
    }
    
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

// Utility function to get default image paths
export const getDefaultImage = (type = 'product') => {
  const defaultImages = {
    product: 'images/default/product-placeholder.jpg',
    user: 'images/default/user-placeholder.jpg',
    seller: 'images/default/seller-placeholder.jpg'
  };
  
  return defaultImages[type] || defaultImages.product;
};
