const functions = require('firebase-functions');
const { getStorage, ref, uploadBytes, getDownloadURL } = require('firebase-admin/storage');
const sharp = require('sharp');

// Initialize Firebase Admin
const admin = require('firebase-admin');
admin.initializeApp();

// Create a thumbnail of an image
const createThumbnail = async (file, metadata) => {
  try {
    // Only process image files
    if (metadata.contentType && !metadata.contentType.startsWith('image/')) {
      return null;
    }

    // Create a thumbnail
    const thumbnailPath = `thumbnails/${file.name}`;
    const thumbnailRef = ref(getStorage(), thumbnailPath);

    // Download the image
    const buffer = await admin.storage().bucket().file(file.name).download();
    
    // Resize and optimize the image
    const thumbnail = await sharp(buffer[0])
      .resize(300, 300, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .toBuffer();

    // Upload the thumbnail
    await uploadBytes(thumbnailRef, thumbnail, {
      contentType: 'image/jpeg'
    });

    // Get the download URL
    const url = await getDownloadURL(thumbnailRef);
    
    return {
      thumbnailPath,
      url
    };
  } catch (error) {
    console.error('Error creating thumbnail:', error);
    return null;
  }
};

// Cloud Function to handle image uploads
exports.handleImageUpload = functions.storage.object().onFinalize(async (object) => {
  try {
    // Create a thumbnail
    const thumbnail = await createThumbnail(object, object.metadata);
    
    if (thumbnail) {
      // Update the database with thumbnail URL
      const db = admin.firestore();
      const docRef = db.collection('images').doc(object.name);
      await docRef.set({
        thumbnailUrl: thumbnail.url,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }
  } catch (error) {
    console.error('Error in handleImageUpload:', error);
    return null;
  }
});

// Cloud Function to delete images and thumbnails
exports.handleImageDelete = functions.storage.object().onDelete(async (object) => {
  try {
    // Delete thumbnail if it exists
    const thumbnailPath = `thumbnails/${object.name}`;
    const thumbnailRef = ref(getStorage(), thumbnailPath);
    
    // Delete from database
    const db = admin.firestore();
    const docRef = db.collection('images').doc(object.name);
    await docRef.delete();
  } catch (error) {
    console.error('Error in handleImageDelete:', error);
    return null;
  }
});
