import React from 'react';
import { useImageUpload } from '../hooks/useImageUpload';
import { Button } from 'react-bootstrap';

const ImageUpload = ({ type = 'product', className = '', onUpload, onDelete }) => {
  const { image, uploading, error, handleImageUpload, handleImageDelete } = useImageUpload(type);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      try {
        const result = await handleImageUpload(file);
        if (onUpload) {
          onUpload(result);
        }
      } catch (err) {
        console.error('Error uploading image:', err);
      }
    }
  };

  return (
    <div className={`image-upload-container ${className}`}>
      {image ? (
        <div className="image-preview">
          <img 
            src={image.url} 
            alt="Preview" 
            className="img-fluid"
            style={{ maxWidth: '300px' }}
          />
          <Button 
            variant="danger" 
            size="sm" 
            onClick={handleImageDelete}
            disabled={uploading}
            style={{ marginTop: '10px' }}
          >
            Remove Image
          </Button>
        </div>
      ) : (
        <div className="upload-button">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            style={{ display: 'none' }}
            id={`image-upload-${type}`}
          />
          <label 
            htmlFor={`image-upload-${type}`}
            className="btn btn-primary"
          >
            {uploading ? 'Uploading...' : 'Upload Image'}
          </label>
        </div>
      )}
      
      {error && <div className="text-danger mt-2">{error}</div>}
    </div>
  );
};

export default ImageUpload;
