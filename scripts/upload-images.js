import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { createCanvas } from 'canvas';
import { existsSync, writeFileSync, readFileSync } from 'fs';
import { Buffer } from 'buffer';

const firebaseConfig = {
  apiKey: "AIzaSyB8NY5y80U8J78IkX9iVFKguh8-UC0ZG9k",
  authDomain: "unitade1.firebaseapp.com",
  projectId: "unitade1",
  storageBucket: "unitade1.firebasestorage.app",
  messagingSenderId: "675901174675",
  appId: "1:675901174675:web:d93d7c5a1064d6414b6e66",
  measurementId: "G-R37EXYNZG5"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

const uploadImages = async (folder, files) => {
  try {
    console.log(`Uploading images to ${folder} folder...`);
    for (const file of files) {
      const storageRef = ref(storage, `${folder}/${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      console.log(`Uploaded ${file.name} to ${folder}:`, url);
    }
    console.log('All images uploaded successfully!');
  } catch (error) {
    console.error('Error uploading images:', error);
  }
};

// Sample images to upload
const sampleImages = [
  { name: 'calculator-1.jpg', path: 'images/products/calculator-1.jpg' },
  { name: 'calculator-2.jpg', path: 'images/products/calculator-2.jpg' },
  { name: 'calculator-3.jpg', path: 'images/products/calculator-3.jpg' },
  { name: 'coffee-bean-co.jpg', path: 'images/sellers/coffee-bean-co.jpg' },
  { name: 'john-doe.jpg', path: 'images/users/john-doe.jpg' },
  { name: 'jane-smith.jpg', path: 'images/users/jane-smith.jpg' }
];

// Create sample images if they don't exist
const createSampleImages = async () => {
  try {
    for (const image of sampleImages) {
      const filePath = image.path;
      if (!existsSync(filePath)) {
        // Create a simple placeholder image using canvas
        const canvas = createCanvas(800, 600);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#333';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = '30px Arial';
        ctx.fillText(image.name.replace('.jpg', ''), 100, canvas.height / 2);
        
        // Convert canvas to buffer
        const buffer = Buffer.from(canvas.toBuffer('image/jpeg'));
        writeFileSync(filePath, buffer);
      }
    }
    console.log('Created sample images');
  } catch (error) {
    console.error('Error creating sample images:', error);
  }
};

// Main function
const main = async () => {
  await createSampleImages();
  
  // Upload product images
  await uploadImages('products', [
    readFileSync('images/products/calculator-1.jpg'),
    readFileSync('images/products/calculator-2.jpg'),
    readFileSync('images/products/calculator-3.jpg')
  ]);

  // Upload seller image
  await uploadImages('sellers', [
    readFileSync('images/sellers/coffee-bean-co.jpg')
  ]);

  // Upload user images
  await uploadImages('users', [
    readFileSync('images/users/john-doe.jpg'),
    readFileSync('images/users/jane-smith.jpg')
  ]);
};

main();
