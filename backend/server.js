require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const otpStore = new Map();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD
  },
  tls: {
    // Do not fail on invalid certs in development
    rejectUnauthorized: false
  }
});

app.post('/api/send-otp', async (req, res) => {
  const { email } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiry = Date.now() + 10 * 60 * 1000;
  otpStore.set(email, { otp, expiry, attempts: 0 });
  try {
    await transporter.sendMail({
      from: `"UniTrade" <${process.env.EMAIL}>`,
      to: email,
      subject: 'Your Verification Code',
      html: `<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;\"><h2>Email Verification</h2><p>Your verification code is:</p><h1 style=\"font-size: 36px; letter-spacing: 5px; color: #2563eb;\">${otp}</h1><p>This code will expire in 10 minutes.</p><p>If you didn't request this, please ignore this email.</p></div>`
    });
    res.json({ success: true, message: 'Verification code sent' });
  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({ success: false, message: 'Failed to send verification code' });
  }
});

app.post('/api/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  const storedData = otpStore.get(email);
  if (!storedData) {
    return res.status(400).json({ success: false, message: 'No OTP found for this email' });
  }
  if (Date.now() > storedData.expiry) {
    otpStore.delete(email);
    return res.status(400).json({ success: false, message: 'OTP has expired' });
  }
  if (storedData.attempts >= 5) {
    otpStore.delete(email);
    return res.status(400).json({ success: false, message: 'Too many attempts' });
  }
  if (storedData.otp === otp) {
    otpStore.delete(email);

    // Find the user and update their status
    const userIndex = users.findIndex(u => u.email === email);
    if (userIndex !== -1) {
      users[userIndex].emailVerified = true;
      if (users[userIndex].status === 'pending_verification') {
        users[userIndex].status = 'approved';
      }
      saveUsers();
    }

    res.json({ success: true, message: 'Email verified successfully' });
  } else {
    storedData.attempts++;
    res.status(400).json({ success: false, message: 'Invalid OTP' });
  }
});

// User and session storage
const usersFilePath = path.join(__dirname, 'users.json');

const loadUsers = () => {
  try {
    if (fs.existsSync(usersFilePath)) {
      const data = fs.readFileSync(usersFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading users file:', err);
  }
  return [];
};

const saveUsers = () => {
  try {
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
  } catch (err) {
    console.error('Error writing users file:', err);
  }
};

let users = loadUsers();
const sessions = new Map();

app.post('/api/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, role, sellerType, university } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    if (users.find(u => u.email === email)) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let status = 'approved';
    let emailVerified = true;

    if (role === 'seller') {
      if (sellerType === 'student') {
        status = 'pending_verification';
        emailVerified = false;
      } else if (sellerType === 'professional') {
        status = 'pending_review';
      }
    }

    const newUser = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: role || 'buyer',
      sellerType: sellerType,
      university, // Add university to user object
      emailVerified,
      status,
      active: true
    };

    users.push(newUser);
    saveUsers();
    res.status(201).json({ success: true, message: 'User registered successfully' });
  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ success: false, message: 'An internal server error occurred.' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { ...user, password: undefined } });
});

app.post('/api/logout', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  res.json({ success: true, message: 'Logged out successfully' });
});

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ success: false, message: 'Unauthorized: No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ success: false, message: 'Unauthorized: Invalid token' });
    }
    req.user = decoded; // Contains { id, role }
    next();
  });
};

app.get('/api/user/me', authenticate, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  const { password, ...userToSend } = user;
  res.json({ success: true, user: userToSend });
});

app.put('/api/user/profile', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const userId = sessions.get(token);
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  const updatedUser = { ...users[userIndex], ...req.body };
  users[userIndex] = updatedUser;
  const { password, ...userToSend } = updatedUser;
  res.json({ success: true, user: userToSend });
});

app.post('/api/forgot-password', (req, res) => {
  const { email } = req.body;
  console.log(`Password reset requested for ${email}`);
  res.json({ success: true, message: 'If a user with that email exists, a password reset link has been sent.' });
});

// Products endpoints
const productsFilePath = path.join(__dirname, 'products.json');

const loadProducts = () => {
  try {
    if (fs.existsSync(productsFilePath)) {
      const data = fs.readFileSync(productsFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading products file:', err);
  }
  return [];
};

const saveProducts = (products) => {
  try {
    fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2));
  } catch (err) {
    console.error('Error writing products file:', err);
  }
};

let products = loadProducts();

// Get all products
app.get('/api/products', (req, res) => {
  const { university } = req.query;

  if (university) {
    // Find all sellers from the specified university
    const sellerIds = users
      .filter(user => user.university === university && user.role === 'seller')
      .map(user => user.id);

    // Filter products by those seller IDs
    const filteredProducts = products.filter(product => sellerIds.includes(product.sellerId));
    res.json({ success: true, products: filteredProducts });
  } else {
    // If no university is specified, return all products
    res.json({ success: true, products });
  }
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, product });
});

// Create new product
app.post('/api/products', authenticate, (req, res) => {
  try {
    const productData = req.body;
    
    // Validate required fields
    if (!productData.name || !productData.price) {
      return res.status(400).json({ success: false, message: 'Name and price are required' });
    }
    
    const newProduct = {
      id: uuidv4(),
      ...productData,
      sellerId: req.user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    products.push(newProduct);
    saveProducts(products);
    
    res.status(201).json({ success: true, product: newProduct, message: 'Product created successfully' });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, message: 'Failed to create product' });
  }
});

// Update product
app.put('/api/products/:id', authenticate, (req, res) => {
  try {
    const productId = req.params.id;
    const productData = req.body;
    
    const index = products.findIndex(p => p.id === productId);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    // Check if user is the seller of this product
    if (products[index].sellerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You are not authorized to update this product' });
    }
    
    const updatedProduct = {
      ...products[index],
      ...productData,
      updatedAt: new Date().toISOString()
    };
    
    products[index] = updatedProduct;
    saveProducts(products);
    
    res.json({ success: true, product: updatedProduct, message: 'Product updated successfully' });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ success: false, message: 'Failed to update product' });
  }
});

// Delete product
app.delete('/api/products/:id', authenticate, (req, res) => {
  try {
    const productId = req.params.id;
    
    const index = products.findIndex(p => p.id === productId);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    // Check if user is the seller of this product
    if (products[index].sellerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You are not authorized to delete this product' });
    }
    
    products.splice(index, 1);
    saveProducts(products);
    
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: 'Failed to delete product' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
