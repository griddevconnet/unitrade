import api from './api';
import { auth } from '../firebase/config'; // Assuming you have a firebase-config file exporting auth

// Helper to get the auth token
const getAuthHeader = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error('No authenticated user found.');
  const token = await user.getIdToken();
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

export const getPendingSellers = async () => {
  try {
    const config = await getAuthHeader();
    const response = await api.get('/admin/pending-sellers', config);
    return response.data;
  } catch (err) {
    const errorMessage = err.response?.data?.message || 'Failed to fetch pending sellers';
    console.error('Error in getPendingSellers:', errorMessage);
    throw new Error(errorMessage);
  }
};

export const verifySeller = async (uid, status) => {
  if (!['approved', 'rejected'].includes(status)) {
    throw new Error('Invalid status for verification.');
  }
  try {
    const config = await getAuthHeader();
    const response = await api.post(`/admin/verify-seller/${uid}`, { status }, config);
    return response.data;
  } catch (err) {
    const errorMessage = err.response?.data?.message || 'Failed to verify seller';
    console.error('Error in verifySeller:', errorMessage);
    throw new Error(errorMessage);
  }
};

export const getAdmins = async () => {
  try {
    const config = await getAuthHeader();
    const response = await api.get('/admin/admins', config);
    return response.data;
  } catch (err) {
    const errorMessage = err.response?.data?.message || 'Failed to fetch admins';
    console.error('Error in getAdmins:', errorMessage);
    throw new Error(errorMessage);
  }
};

export const addAdmin = async (email) => {
  try {
    const config = await getAuthHeader();
    const response = await api.post('/admin/admins', { email }, config);
    return response.data;
  } catch (err) {
    const errorMessage = err.response?.data?.message || 'Failed to add admin';
    console.error('Error in addAdmin:', errorMessage);
    throw new Error(errorMessage);
  }
};

export const removeAdmin = async (uid) => {
  try {
    const config = await getAuthHeader();
    const response = await api.delete(`/admin/admins/${uid}`, config);
    return response.data;
  } catch (err) {
    const errorMessage = err.response?.data?.message || 'Failed to remove admin';
    console.error('Error in removeAdmin:', errorMessage);
    throw new Error(errorMessage);
  }
};

