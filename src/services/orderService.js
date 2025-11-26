import api from './api';

/**
 * Fetches all orders for the current user.
 * @returns {Promise<Array>} A promise that resolves to an array of orders.
 */
export const getOrders = async (userId = null) => {
  try {
    const response = await api.get('/orders', { params: { userId } });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch orders:', error);
    throw error;
  }
};

/**
 * Updates the status of an order
 * @param {string} orderId - The ID of the order to update
 * @param {Object} statusData - The new status data
 * @param {string} statusData.status - The new status (e.g., 'processing', 'shipped', 'delivered', 'cancelled')
 * @returns {Promise<Object>} A promise that resolves to the updated order
 */
export const updateOrderStatus = async (orderId, statusData) => {
  try {
    const response = await api.patch(`/orders/${orderId}/status`, statusData);
    return response.data;
  } catch (error) {
    console.error('Failed to update order status:', error);
    throw error;
  }
};
