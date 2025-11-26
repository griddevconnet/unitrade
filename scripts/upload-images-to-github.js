const fs = require('fs');
const path = require('path');

// Create sample images directory structure
const createSampleImages = () => {
  const folders = ['products', 'sellers', 'users'];
  folders.forEach(folder => {
    const folderPath = path.join('images', folder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
  });

  // Create sample images
  const sampleImages = [
    { folder: 'products', name: 'calculator-1.jpg' },
    { folder: 'products', name: 'calculator-2.jpg' },
    { folder: 'products', name: 'calculator-3.jpg' },
    { folder: 'sellers', name: 'coffee-bean-co.jpg' },
    { folder: 'users', name: 'john-doe.jpg' },
    { folder: 'users', name: 'jane-smith.jpg' }
  ];

  sampleImages.forEach(image => {
    const imagePath = path.join('images', image.folder, image.name);
    if (!fs.existsSync(imagePath)) {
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
      fs.writeFileSync(imagePath, buffer);
      console.log(`Created ${image.name}`);
    }
  });
};

// Main function
async function main() {
  try {
    createSampleImages();
    console.log('Sample images created successfully!');
    
    // Add instructions for next steps
    console.log('\nNext steps:');
    console.log('1. Commit and push the images to GitHub:');
    console.log('   git add images/*');
    console.log('   git commit -m "Add sample images"');
    console.log('   git push origin main');
    console.log('\n2. The images will be available via jsDelivr CDN at:');
    console.log('   https://cdn.jsdelivr.net/gh/Decnoc-unitrade/UniTrade@main/images/...');
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
