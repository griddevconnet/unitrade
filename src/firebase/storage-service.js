// Image server configuration
const IMAGE_SERVER_URL = 'http://localhost:5001';
const DEFAULT_IMAGE_URL = 'https://picsum.photos/400/300';

export const uploadImage = async (file, folder = 'images') => {
  try {
    // Check if file is a URL string (for default images)
    if (typeof file === 'string' && file.startsWith('http')) {
      return file; // Return the URL directly
    }
    
    // Create form data for the file upload
    const formData = new FormData();
    formData.append('file', file);
    
    // Upload to Python image server
    console.log('Uploading to Python image server...');
    const response = await fetch(`${IMAGE_SERVER_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(`Image server error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success) {
      console.log('Image uploaded successfully:', data.url);
      return data.url;
    } else {
      throw new Error(data.error || 'Unknown error uploading image');
    }
  } catch (error) {
    console.error('Error uploading image:', error);
    // Return a fallback image URL instead of throwing
    const seed = typeof file === 'object' ? `${file.name}_${file.size}_${Date.now()}` : Date.now();
    return `${DEFAULT_IMAGE_URL}?seed=${encodeURIComponent(seed)}`;
  }
};

export const getImageUrl = async (path) => {
  try {
    // If it's already a full URL, return it
    if (path.startsWith('http')) {
      return path;
    }
    
    // Otherwise, construct the URL to the image server
    return `${IMAGE_SERVER_URL}/uploads/${path}`;
  } catch (error) {
    console.error('Error getting image URL:', error);
    return DEFAULT_IMAGE_URL;
  }
};

export const listImages = async (folder = 'images') => {
  try {
    // This would need to be implemented on the Python server
    // For now, return an empty array
    console.warn('listImages not implemented for Python image server');
    return [];
  } catch (error) {
    console.error('Error listing images:', error);
    return [];
  }
};
