import React, { createContext, useContext, useCallback, useEffect } from 'react';
import { toastRef } from '../components/ui/Notification';

// Create the context
const NotificationContext = createContext(null);

// Create a provider component
export const NotificationProvider = ({ children }) => {
  const showNotification = useCallback((message, type = 'info', options = {}) => {
    console.log(`[NotificationContext] Showing ${type} notification:`, message);
    
    // Use our toast reference which has better error handling
    const toastFn = toastRef.current[type] || toastRef.current.info;
    
    try {
      // Ensure we have a container ID
      const toastOptions = {
        containerId: 'notification-container',
        ...options,
        style: {
          zIndex: 999999,
          position: 'fixed',
          top: '20px',
          right: '20px',
          ...options.style,
        },
      };
      
      // Call the appropriate toast function
      toastFn(message, toastOptions);
    } catch (error) {
      console.error('Error showing notification:', error);
      // Fallback to console if toast fails
      console[type === 'error' ? 'error' : 'log'](`[Notification] ${type.toUpperCase()}: ${message}`);
    }
  }, []);

  // Helper methods for different notification types
  const showSuccess = useCallback((message, options) => {
    showNotification(message, 'success', options);
  }, [showNotification]);

  const showError = useCallback((message, options) => {
    showNotification(message, 'error', options);
  }, [showNotification]);

  const showWarning = useCallback((message, options) => {
    showNotification(message, 'warning', options);
  }, [showNotification]);

  const showInfo = useCallback((message, options) => {
    showNotification(message, 'info', options);
  }, [showNotification]);

  const value = {
    showNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook to use the notification context
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
