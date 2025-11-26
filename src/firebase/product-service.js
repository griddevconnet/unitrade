import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  increment,
  serverTimestamp
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from './config';

// Get all products with optional filtering and pagination
export const getProducts = async (filters = {}, sortBy = 'dateAdded', sortOrder = 'desc', pageSize = 10, lastDoc = null) => {
  try {
    // Start building query
    let productsQuery = collection(db, 'products');
    let constraints = [];
    
    // Apply filters
    if (filters.category) {
      constraints.push(where('category', '==', filters.category));
    }
    
    if (filters.condition) {
      constraints.push(where('condition', '==', filters.condition));
    }
    
    if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
      constraints.push(where('price', '>=', filters.minPrice));
      constraints.push(where('price', '<=', filters.maxPrice));
    } else if (filters.minPrice !== undefined) {
      constraints.push(where('price', '>=', filters.minPrice));
    } else if (filters.maxPrice !== undefined) {
      constraints.push(where('price', '<=', filters.maxPrice));
    }
    
    if (filters.sellerId) {
      constraints.push(where('seller.id', '==', filters.sellerId));
    }
    
    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }
    
    if (filters.featured === true) {
      constraints.push(where('featured', '==', true));
    }
    
    if (filters.reported === true) {
      constraints.push(where('reported', '==', true));
    }
    
    // Apply sorting
    constraints.push(orderBy(sortBy, sortOrder));
    
    // Apply pagination
    constraints.push(limit(pageSize));
    
    if (lastDoc) {
      constraints.push(startAfter(lastDoc));
    }
    
    // Execute query
    const q = query(productsQuery, ...constraints);
    const querySnapshot = await getDocs(q);
    
    // Process results
    const products = [];
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    // Return results and last document for pagination
    return {
      products,
      lastDoc: querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1] : null
    };
  } catch (error) {
    throw error;
  }
};

// Get a single product by ID
export const getProductById = async (productId) => {
  try {
    const productDoc = await getDoc(doc(db, 'products', productId));
    
    if (productDoc.exists()) {
      return {
        id: productDoc.id,
        ...productDoc.data()
      };
    } else {
      throw new Error('Product not found');
    }
  } catch (error) {
    throw error;
  }
};

// Add a new product
export const addProduct = async (productData, images) => {
  try {
    // First, add the product to Firestore without images
    const productRef = await addDoc(collection(db, 'products'), {
      ...productData,
      images: [],
      dateAdded: serverTimestamp(),
      status: 'available',
      featured: false,
      reported: false,
      reportCount: 0
    });
    
    // Upload images if provided
    const imageUrls = [];
    
    if (images && images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const imageRef = ref(storage, `products/${productRef.id}/${i}`);
        
        await uploadBytes(imageRef, image);
        const imageUrl = await getDownloadURL(imageRef);
        imageUrls.push(imageUrl);
      }
      
      // Update product with image URLs
      await updateDoc(productRef, {
        images: imageUrls
      });
    }
    
    // Get the complete product data
    const newProductDoc = await getDoc(productRef);
    
    return {
      id: newProductDoc.id,
      ...newProductDoc.data()
    };
  } catch (error) {
    throw error;
  }
};

// Update a product
export const updateProduct = async (productId, updatedData, newImages = []) => {
  try {
    const productRef = doc(db, 'products', productId);
    
    // Get current product data for image handling
    const currentProductDoc = await getDoc(productRef);
    
    if (!currentProductDoc.exists()) {
      throw new Error('Product not found');
    }
    
    const currentProduct = currentProductDoc.data();
    let imageUrls = [...(currentProduct.images || [])];
    
    // Upload new images if provided
    if (newImages && newImages.length > 0) {
      for (let i = 0; i < newImages.length; i++) {
        const image = newImages[i];
        const imageRef = ref(storage, `products/${productId}/${imageUrls.length + i}`);
        
        await uploadBytes(imageRef, image);
        const imageUrl = await getDownloadURL(imageRef);
        imageUrls.push(imageUrl);
      }
    }
    
    // Update product data
    await updateDoc(productRef, {
      ...updatedData,
      images: imageUrls,
      updatedAt: serverTimestamp()
    });
    
    // Get updated product data
    const updatedProductDoc = await getDoc(productRef);
    
    return {
      id: updatedProductDoc.id,
      ...updatedProductDoc.data()
    };
  } catch (error) {
    throw error;
  }
};

// Delete a product
export const deleteProduct = async (productId) => {
  try {
    const productRef = doc(db, 'products', productId);
    
    // Get product data for image deletion
    const productDoc = await getDoc(productRef);
    
    if (!productDoc.exists()) {
      throw new Error('Product not found');
    }
    
    const product = productDoc.data();
    
    // Delete images from storage if they exist
    if (product.images && product.images.length > 0) {
      for (let i = 0; i < product.images.length; i++) {
        try {
          const imageRef = ref(storage, `products/${productId}/${i}`);
          await deleteObject(imageRef);
        } catch (error) {
          console.error('Error deleting image:', error);
          // Continue with deletion even if image deletion fails
        }
      }
    }
    
    // Delete product document
    await deleteDoc(productRef);
    
    return true;
  } catch (error) {
    throw error;
  }
};

// Toggle product status (available/unavailable)
export const toggleProductStatus = async (productId) => {
  try {
    const productRef = doc(db, 'products', productId);
    const productDoc = await getDoc(productRef);
    
    if (!productDoc.exists()) {
      throw new Error('Product not found');
    }
    
    const currentStatus = productDoc.data().status;
    const newStatus = currentStatus === 'available' ? 'unavailable' : 'available';
    
    await updateDoc(productRef, {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    
    return {
      id: productId,
      status: newStatus
    };
  } catch (error) {
    throw error;
  }
};

// Toggle featured status
export const toggleFeaturedStatus = async (productId) => {
  try {
    const productRef = doc(db, 'products', productId);
    const productDoc = await getDoc(productRef);
    
    if (!productDoc.exists()) {
      throw new Error('Product not found');
    }
    
    const currentFeatured = productDoc.data().featured || false;
    
    await updateDoc(productRef, {
      featured: !currentFeatured,
      updatedAt: serverTimestamp()
    });
    
    return {
      id: productId,
      featured: !currentFeatured
    };
  } catch (error) {
    throw error;
  }
};

// Report a product
export const reportProduct = async (productId, reason) => {
  try {
    const productRef = doc(db, 'products', productId);
    
    await updateDoc(productRef, {
      reported: true,
      reportCount: increment(1),
      updatedAt: serverTimestamp()
    });
    
    // Add report to reports collection
    await addDoc(collection(db, 'reports'), {
      productId,
      reason,
      timestamp: serverTimestamp()
    });
    
    return true;
  } catch (error) {
    throw error;
  }
};

// Clear product reports
export const clearProductReports = async (productId) => {
  try {
    const productRef = doc(db, 'products', productId);
    
    await updateDoc(productRef, {
      reported: false,
      reportCount: 0,
      updatedAt: serverTimestamp()
    });
    
    // Delete reports from reports collection
    const reportsQuery = query(
      collection(db, 'reports'),
      where('productId', '==', productId)
    );
    
    const reportsSnapshot = await getDocs(reportsQuery);
    
    reportsSnapshot.forEach(async (reportDoc) => {
      await deleteDoc(reportDoc.ref);
    });
    
    return true;
  } catch (error) {
    throw error;
  }
};

// Search products by name or description
export const searchProducts = async (searchTerm, pageSize = 10, lastDoc = null) => {
  try {
    // This is a simple implementation that doesn't use full-text search
    // For production, consider using Algolia or similar service
    
    const productsRef = collection(db, 'products');
    let q = query(
      productsRef,
      orderBy('name'),
      limit(pageSize)
    );
    
    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }
    
    const querySnapshot = await getDocs(q);
    
    // Filter results client-side (not efficient for large datasets)
    const products = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const name = data.name.toLowerCase();
      const description = data.description.toLowerCase();
      const term = searchTerm.toLowerCase();
      
      if (name.includes(term) || description.includes(term)) {
        products.push({
          id: doc.id,
          ...data
        });
      }
    });
    
    return {
      products,
      lastDoc: querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1] : null
    };
  } catch (error) {
    throw error;
  }
};
