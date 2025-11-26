// Mock API service for testing without a backend
import { v4 as uuidv4 } from 'uuid';

// Use localStorage for persistence
const loadProducts = () => {
  try {
    const savedProducts = localStorage.getItem('unitrade_products');
    return savedProducts ? JSON.parse(savedProducts) : [];
  } catch (error) {
    console.error('Error loading products from localStorage:', error);
    return [];
  }
};

const saveProducts = (products) => {
  try {
    localStorage.setItem('unitrade_products', JSON.stringify(products));
  } catch (error) {
    console.error('Error saving products to localStorage:', error);
  }
};

// Load products from localStorage
let products = loadProducts();

// Q&A data management
const loadQna = () => {
  try {
    const savedQna = localStorage.getItem('unitrade_qna');
    return savedQna ? JSON.parse(savedQna) : [];
  } catch (error) {
    console.error('Error loading Q&A from localStorage:', error);
    return [];
  }
};

const saveQna = (qna) => {
  try {
    localStorage.setItem('unitrade_qna', JSON.stringify(qna));
  } catch (error) {
    console.error('Error saving Q&A to localStorage:', error);
  }
};

let qna = loadQna();

// Mock delay to simulate network request
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API functions
export const mockApi = {
  // Create a new product
  createProduct: async (productData) => {
    await delay(800); // Simulate network delay
    
    try {
      const { seller, ...restOfProductData } = productData;

      const newProduct = {
        ...restOfProductData,
        id: uuidv4(),
        seller: {
          id: seller.id, // Explicitly use the passed seller ID
          name: seller.name || 'Anonymous Seller',
          profilePicture: seller.profilePicture || 'default-avatar.png',
          userType: seller.userType || 'student',
          school: seller.school || 'Unknown School', // Add school field
        },
        rating: { average: 0, count: 0 }, // Initialize rating for new products
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      products.push(newProduct);
      
      // Save to localStorage for persistence
      saveProducts(products);
      
      console.log('Product created successfully:', newProduct);
      
      return {
        data: {
          success: true,
          product: newProduct,
          message: 'Product created successfully'
        }
      };
    } catch (error) {
      console.error('Error creating product:', error);
      return {
        data: {
          success: false,
          message: error.message || 'Failed to create product'
        }
      };
    }
  },
  
  // Get all products
  getProducts: async () => {
    await delay(500);
    // Reload products from localStorage to ensure we have the latest data
    let products = loadProducts();

    // Data migration for existing products without a school
    const migratedProducts = products.map(p => {
      if (p.seller && !p.seller.school) {
        return {
          ...p,
          seller: {
            ...p.seller,
            school: 'UENR' // Default school for old products
          }
        };
      }
      return p;
    });

    console.log('mockApi.getProducts - products from localStorage:', migratedProducts);
    return {
      data: {
        success: true,
        products: migratedProducts
      }
    };
  },
  
  // Get a single product by ID
  getProduct: async (id) => {
    await delay(300);
    const product = products.find(p => p.id === id);
    
    if (product) {
      return {
        data: {
          success: true,
          product
        }
      };
    } else {
      return {
        data: {
          success: false,
          message: 'Product not found'
        }
      };
    }
  },
  
  // Update a product
  updateProduct: async (id, productData) => {
    await delay(600);
    
    try {
      const index = products.findIndex(p => p.id === id);
      
      if (index === -1) {
        return {
          data: {
            success: false,
            message: 'Product not found'
          }
        };
      }
      
      // Update the product
      const updatedProduct = {
        ...products[index],
        ...productData,
        updatedAt: new Date().toISOString()
      };
      
      products[index] = updatedProduct;
      
      // Save to localStorage for persistence
      saveProducts(products);
      
      console.log('Product updated successfully:', updatedProduct);
      
      return {
        data: {
          success: true,
          product: updatedProduct,
          message: 'Product updated successfully'
        }
      };
    } catch (error) {
      console.error('Error updating product:', error);
      return {
        data: {
          success: false,
          message: error.message || 'Failed to update product'
        }
      };
    }
  },
  
  // Delete a product
  deleteProduct: async (id) => {
    await delay(500);
    
    try {
      const index = products.findIndex(p => p.id === id);
      
      if (index === -1) {
        return {
          data: {
            success: false,
            message: 'Product not found'
          }
        };
      }
      
      // Remove the product
      const deletedProduct = products.splice(index, 1)[0];
      
      // Save to localStorage for persistence
      saveProducts(products);
      
      console.log('Product deleted successfully:', deletedProduct);
      
      return {
        data: {
          success: true,
          message: 'Product deleted successfully'
        }
      };
    } catch (error) {
      console.error('Error deleting product:', error);
      return {
        data: {
          success: false,
          message: error.message || 'Failed to delete product'
        }
      };
    }
  },

  // Get Q&A for a product
  getProductQA: async (productId) => {
    await delay(400);
    qna = loadQna(); // Ensure latest data
    const productQna = qna.filter(item => item.productId === productId);
    return productQna;
  },

  // Add a question
  addQuestion: async (productId, questionText) => {
    await delay(600);
    const newQuestion = {
      id: uuidv4(),
      productId,
      question: questionText,
      askedBy: 'Test User', // Replace with actual user data
      askedDate: new Date().toISOString(),
      answer: null,
      answeredBy: null,
      answeredDate: null,
    };
    qna.unshift(newQuestion); // Add to the beginning
    saveQna(qna);
    return newQuestion;
  },

  // Add an answer to a question
  addAnswer: async (questionId, answerText) => {
    await delay(600);
    const questionIndex = qna.findIndex(item => item.id === questionId);
    if (questionIndex > -1) {
      qna[questionIndex].answer = answerText;
      qna[questionIndex].answeredBy = 'Seller'; // Replace with actual seller data
      qna[questionIndex].answeredDate = new Date().toISOString();
      saveQna(qna);
      return qna[questionIndex];
    }
    throw new Error('Question not found');
  }
};

export default mockApi;
