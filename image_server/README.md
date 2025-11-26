# UniTrade Image Server

A simple Python Flask server for handling product image uploads for the UniTrade application.

## Features

- Image upload API endpoint
- CORS support for cross-domain requests
- Secure filename handling
- File type validation
- Configurable upload size limits

## Setup

1. Install Python 3.8+ if not already installed
2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
3. Run the server:
   ```
   python app.py
   ```

## API Endpoints

### Upload Image
- **URL**: `/api/upload`
- **Method**: `POST`
- **Form Data**: `file` - The image file to upload
- **Response**: JSON with image URL
  ```json
  {
    "success": true,
    "url": "http://localhost:5001/uploads/unique-filename.jpg",
    "filename": "unique-filename.jpg"
  }
  ```

### Health Check
- **URL**: `/api/health`
- **Method**: `GET`
- **Response**: Server status
  ```json
  {
    "status": "healthy",
    "message": "Image server is running"
  }
  ```

## Access Uploaded Images
- Images are available at: `http://localhost:5001/uploads/filename.jpg`
