import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './config';

// Create a new order
export const createOrder = async (orderData) => {
  try {
    // Add order to Firestore
    const orderRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      status: 'pending',
      paymentStatus: 'pending'
    });
    
    // Get the complete order data
    const orderSnapshot = await getDoc(orderRef);
    
    return {
      id: orderRef.id,
      ...orderSnapshot.data()
    };
  } catch (error) {
    throw error;
  }
};

// Get all orders with optional filtering and pagination
export const getOrders = async (filters = {}, sortBy = 'createdAt', sortOrder = 'desc', pageSize = 10, lastDoc = null) => {
  try {
    // Start building query
    let ordersQuery = collection(db, 'orders');
    let constraints = [];
    
    // Apply filters
    if (filters.userId) {
      constraints.push(where('userId', '==', filters.userId));
    }
    
    if (filters.sellerId) {
      constraints.push(where('items', 'array-contains', { sellerId: filters.sellerId }));
    }
    
    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }
    
    if (filters.paymentStatus) {
      constraints.push(where('paymentStatus', '==', filters.paymentStatus));
    }
    
    // Apply sorting
    constraints.push(orderBy(sortBy, sortOrder));
    
    // Apply pagination
    constraints.push(limit(pageSize));
    
    if (lastDoc) {
      constraints.push(startAfter(lastDoc));
    }
    
    // Execute query
    const q = query(ordersQuery, ...constraints);
    const querySnapshot = await getDocs(q);
    
    // Process results
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    // Return results and last document for pagination
    return {
      orders,
      lastDoc: querySnapshot.docs.length > 0 ? querySnapshot.docs[querySnapshot.docs.length - 1] : null
    };
  } catch (error) {
    throw error;
  }
};

// Get a single order by ID
export const getOrderById = async (orderId) => {
  try {
    const orderDoc = await getDoc(doc(db, 'orders', orderId));
    
    if (orderDoc.exists()) {
      return {
        id: orderDoc.id,
        ...orderDoc.data()
      };
    } else {
      throw new Error('Order not found');
    }
  } catch (error) {
    throw error;
  }
};

// Update order status
export const updateOrderStatus = async (orderId, status) => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    
    await updateDoc(orderRef, {
      status,
      updatedAt: serverTimestamp()
    });
    
    // Get updated order data
    const updatedOrderDoc = await getDoc(orderRef);
    
    return {
      id: updatedOrderDoc.id,
      ...updatedOrderDoc.data()
    };
  } catch (error) {
    throw error;
  }
};

// Update payment status
export const updatePaymentStatus = async (orderId, paymentStatus) => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    
    await updateDoc(orderRef, {
      paymentStatus,
      updatedAt: serverTimestamp()
    });
    
    // Get updated order data
    const updatedOrderDoc = await getDoc(orderRef);
    
    return {
      id: updatedOrderDoc.id,
      ...updatedOrderDoc.data()
    };
  } catch (error) {
    throw error;
  }
};

// Get order statistics
export const getOrderStatistics = async (userId = null) => {
  try {
    let ordersQuery;
    
    if (userId) {
      // Get statistics for a specific user
      ordersQuery = query(
        collection(db, 'orders'),
        where('userId', '==', userId)
      );
    } else {
      // Get statistics for all orders (admin)
      ordersQuery = collection(db, 'orders');
    }
    
    const querySnapshot = await getDocs(ordersQuery);
    
    // Calculate statistics
    let totalOrders = 0;
    let totalRevenue = 0;
    let pendingOrders = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;
    
    querySnapshot.forEach((doc) => {
      const order = doc.data();
      totalOrders++;
      
      // Calculate total revenue from completed orders with paid status
      if (order.status === 'completed' && order.paymentStatus === 'paid') {
        totalRevenue += order.totalAmount || 0;
      }
      
      // Count orders by status
      if (order.status === 'pending' || order.status === 'processing') {
        pendingOrders++;
      } else if (order.status === 'completed') {
        completedOrders++;
      } else if (order.status === 'cancelled') {
        cancelledOrders++;
      }
    });
    
    return {
      totalOrders,
      totalRevenue,
      pendingOrders,
      completedOrders,
      cancelledOrders
    };
  } catch (error) {
    throw error;
  }
};

// Get recent orders
export const getRecentOrders = async (limit = 5) => {
  try {
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(limit)
    );
    
    const querySnapshot = await getDocs(ordersQuery);
    
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return orders;
  } catch (error) {
    throw error;
  }
};
