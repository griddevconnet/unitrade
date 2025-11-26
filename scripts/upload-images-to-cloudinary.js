const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: 'your-cloud-name', // Replace with your Cloudinary cloud name
  api_key: 'your-api-key',      // Replace with your Cloudinary API key
  api_secret: 'your-api-secret' // Replace with your Cloudinary API secret
});

// Sample images to upload
const sampleImages = [
  { name: 'calculator-1.jpg', folder: 'products' },
  { name: 'calculator-2.jpg', folder: 'products' },
  { name: 'calculator-3.jpg', folder: 'products' },
  { name: 'coffee-bean-co.jpg', folder: 'sellers' },
  { name: 'john-doe.jpg', folder: 'users' },
  { name: 'jane-smith.jpg', folder: 'users' }
];

// Upload images to Cloudinary
async function uploadImages() {
  try {
    for (const image of sampleImages) {
      const result = await cloudinary.uploader.upload(
        `images/${image.folder}/${image.name}`,
        {
          folder: image.folder,
          use_filename: true,
          unique_filename: false
        }
      );
      console.log(`Uploaded ${image.name} to ${image.folder}:`, result.secure_url);
    }
    console.log('All images uploaded successfully!');
  } catch (error) {
    console.error('Error uploading images:', error);
  }
}

// Create sample images
function createSampleImages() {
  sampleImages.forEach((image) => {
    const dir = `images/${image.folder}`;
    if (!require('fs').existsSync(dir)) {
      require('fs').mkdirSync(dir, { recursive: true });
    }
    
    // Create a simple placeholder image
    const canvas = require('canvas').createCanvas(800, 600);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '30px Arial';
    ctx.fillText(image.name.replace('.jpg', ''), 100, canvas.height / 2);
    
    // Save the image
    const buffer = canvas.toBuffer('image/jpeg');
    require('fs').writeFileSync(`images/${image.folder}/${image.name}`, buffer);
    console.log(`Created ${image.name}`);
  });
}

// Main function
async function main() {
  createSampleImages();
  await uploadImages();
}

main();
