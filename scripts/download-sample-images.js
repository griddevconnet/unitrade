const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Create directories
const createDirectories = () => {
  const folders = ['products', 'sellers', 'users'];
  folders.forEach(folder => {
    const folderPath = path.join('images', folder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
  });
};

// Download sample images from Unsplash
const downloadImages = async () => {
  const sampleImages = [
    { folder: 'products', name: 'calculator-1.jpg', url: 'https://images.unsplash.com/photo-1574048212134-9d90f991081a' },
    { folder: 'products', name: 'calculator-2.jpg', url: 'https://images.unsplash.com/photo-1542762933-89c64524aec6' },
    { folder: 'products', name: 'calculator-3.jpg', url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9' },
    { folder: 'sellers', name: 'coffee-bean-co.jpg', url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836' },
    { folder: 'users', name: 'john-doe.jpg', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e' },
    { folder: 'users', name: 'jane-smith.jpg', url: 'https://images.unsplash.com/photo-1529665253569-6d01c0eaf7b6' }
  ];

  for (const image of sampleImages) {
    try {
      const response = await axios({
        url: image.url,
        method: 'GET',
        responseType: 'stream'
      });

      const writer = fs.createWriteStream(
        path.join('images', image.folder, image.name)
      );

      response.data.pipe(writer);

      writer.on('finish', () => {
        console.log(`Successfully downloaded ${image.name}`);
      });

      writer.on('error', (err) => {
        console.error(`Error downloading ${image.name}:`, err);
      });
    } catch (error) {
      console.error(`Error downloading ${image.name}:`, error);
    }
  }
};

// Main function
async function main() {
  try {
    createDirectories();
    await downloadImages();
    console.log('All sample images downloaded successfully!');
    
    // Add instructions for next steps
    console.log('\nNext steps:');
    console.log('1. Add the images to your GitHub repository:');
    console.log('   git add images/*');
    console.log('   git commit -m "Add sample images"');
    console.log('   git push origin main');
    console.log('\n2. The images will be automatically served via jsDelivr CDN');
  } catch (error) {
    console.error('Error:', error);
  }
}

// Install required dependencies
const installDependencies = () => {
  require('child_process').exec('npm install axios', (err) => {
    if (err) {
      console.error('Error installing dependencies:', err);
      return;
    }
    main();
  });
};

installDependencies();
