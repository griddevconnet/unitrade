import React from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes, FaRobot } from 'react-icons/fa';
import LogoFallback from '../../assets/logo-fallback';
import './Notification.css';

// Use the logo from the public directory
const logo = '/logo.png';

// Get the appropriate icon component based on notification type
const getToastIcon = (type) => {
  const iconProps = { size: 20 };
  switch(type) {
    case 'success':
      return <FaCheckCircle {...iconProps} />;
    case 'error':
      return <FaExclamationCircle {...iconProps} />;
    case 'warning':
      return <FaExclamationCircle {...iconProps} />;
    case 'info':
    default:
      return <FaInfoCircle {...iconProps} />;
  }
};

// Get the appropriate title based on notification type
const getToastTitle = (type) => {
  switch(type) {
    case 'success':
      return 'Success!';
    case 'error':
      return 'Error';
    case 'warning':
      return 'Warning';
    case 'info':
    default:
      return 'Info';
  }
};

// Custom toast content component
export const ToastContent = ({ type, message, closeToast }) => (
  <div className={`toast-content ${type}`}>
    {/* Animated Logo */}
    <div className="toast-logo">
      <img 
        src={logo} 
        alt="UniTrade" 
        className="logo-image" 
        onError={(e) => {
          e.target.onerror = null;
          e.target.style.display = 'none';
          e.target.parentNode.appendChild(<LogoFallback size={24} />);
        }}
      />
    </div>
    
    {/* Notification Icon */}
    <div className="toast-icon">
      {getToastIcon(type)}
    </div>
    
    {/* Message Content */}
    <div className="toast-message">
      <div className="toast-title">
        {getToastTitle(type)}
      </div>
      <div className="toast-text">{message}</div>
    </div>
    
    {/* Close Button */}
    <button 
      className="toast-close" 
      onClick={closeToast}
      aria-label="Close notification"
    >
      <FaTimes size={14} />
    </button>
  </div>
);

// Toast configuration
const toastConfig = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  closeButton: false,
  className: 'custom-toast',
  bodyClassName: 'toast-body',
  progressClassName: 'toast-progress',
  toastClassName: 'custom-toast-container',
  transition: 'bounce',
};

// Export the toast instance for use in other components
export const notify = {
  success: (message) => toast(
    <ToastContent type="success" message={message} />,
    { ...toastConfig, className: 'custom-toast success' }
  ),
  error: (message) => toast(
    <ToastContent type="error" message={message} />,
    { ...toastConfig, className: 'custom-toast error', autoClose: 6000 }
  ),
  info: (message) => toast(
    <ToastContent type="info" message={message} />,
    { ...toastConfig, className: 'custom-toast info' }
  ),
  warning: (message) => toast(
    <ToastContent type="warning" message={message} />,
    { ...toastConfig, className: 'custom-toast warning' }
  ),
};

const Notification = () => {
  return (
    <ToastContainer
      position="top-right"
      autoClose={5000}
      hideProgressBar={true}
      newestOnTop={true}
      closeOnClick={true}
      rtl={false}
      pauseOnFocusLoss={false}
      draggable={true}
      pauseOnHover={true}
      theme="colored"
      className="custom-toast-container"
      toastClassName="custom-toast"
      bodyClassName="toast-body"
      closeButton={false}
    />
  );
};

export default Notification;
