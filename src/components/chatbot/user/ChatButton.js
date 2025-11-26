import React, { useState, useEffect } from 'react';
import { FaRobot, FaTimes } from 'react-icons/fa';
import { useChat } from '../../../contexts/ChatContext';
import './ChatButton.css';

const ChatButton = () => {
  const { isOpen, toggleChatWindow } = useChat();
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  // Add a small delay before showing the button to allow for initial page load
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);
  
  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleChatWindow();
  };
  
  if (!isVisible) return null;
  
  return (
    <div 
      className={`chat-button-container ${isOpen ? 'chat-open' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button 
        className="chat-button"
        onClick={handleClick}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <FaTimes className="chat-icon" />
        ) : (
          <FaRobot className="chat-icon" />
        )}
        {isHovered && !isOpen && (
          <span className="chat-tooltip">Need help? Chat with us!</span>
        )}
      </button>
    </div>
  );
};

export default ChatButton;
