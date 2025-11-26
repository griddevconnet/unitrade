import { ref, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase/config';

export const getImageSrc = async (path) => {
  try {
    if (!path) return 'https://via.placeholder.com/300x200/333/fff?text=No+Image';
    
    // Create storage reference
    const storageRef = ref(storage, path);
    
    // Get the download URL
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.error('Error getting image:', error);
    return 'https://via.placeholder.com/300x200/333/fff?text=No+Image';
  }
};
