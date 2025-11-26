import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Spinner } from 'react-bootstrap';
import { FaRobot, FaTimes, FaPaperPlane, FaMinus, FaExpand, FaArrowLeft } from 'react-icons/fa';
import { useChat } from '../../../contexts/ChatContext';
import useEnhancedDeviceDetection from '../../../hooks/useEnhancedDeviceDetection';
import { useAuth } from '../../../contexts/AuthContext';
import ContactForm from './ContactFormNew';
import './ChatWindow.css';

// Format timestamp for messages
const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const ChatWindow = () => {
  // State management
  const [inputMessage, setInputMessage] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  
  // Get chat context
  const { 
    isOpen, 
    toggleChatWindow, 
    messages, 
    isSending, 
    sendMessage: sendChatMessage,
    showContactForm: contextShowForm,
    setShowContactForm: setContextShowForm,
    setMessages  // Add setMessages to destructured values
  } = useChat();
  
  // Get auth context for current user
  const { currentUser } = useAuth();
  
  // Initialize messages state
  const [messageHistory, setMessageHistory] = useState(messages || []);
  
  // Update local messages when context messages change
  useEffect(() => {
    setMessageHistory(messages);
  }, [messages]);
  
  // Update local state when context changes
  useEffect(() => {
    if (contextShowForm !== showContactForm) {
      setShowContactForm(contextShowForm);
    }
  }, [contextShowForm, showContactForm]);
  
  // Get device info
  const { isMobile, isReady: deviceReady } = useEnhancedDeviceDetection();
  
  // Handle sending a message
  const handleSendMessage = useCallback(async (e) => {
    e?.preventDefault();
    
    const message = inputMessage.trim();
    if (!message) return;
    
    // Send the message
    await sendChatMessage(message);
    
    // Clear input and show typing indicator
    setInputMessage('');
    setIsTyping(true);
    
    // Simulate bot response after a short delay
    setTimeout(() => {
      setIsTyping(false);
      scrollToBottom();
    }, 1000);
    
  }, [inputMessage, sendChatMessage]);
  
  // Handle Enter key press (but allow Shift+Enter for new lines)
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  }, [handleSendMessage]);
  
  // Handle close button click - fully close the chat
  const handleCloseChat = useCallback((e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    // Close the chat window using the context function
    toggleChatWindow();
    setIsMinimized(false);
    setContextShowForm(false);
  }, [toggleChatWindow, setContextShowForm]);
  
  // Toggle minimize/expand
  const toggleMinimize = useCallback((e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const newMinimized = !isMinimized;
    setIsMinimized(newMinimized);
    
    // If un-minimizing, ensure chat is open
    if (newMinimized === false && !isOpen) {
      toggleChatWindow();
    }
  }, [isMinimized, isOpen, toggleChatWindow]);
  
  // Toggle expand/collapse
  const toggleExpand = useCallback((e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsExpanded(prev => !prev);
    // If expanding, un-minimize
    if (isMinimized) {
      setIsMinimized(false);
    }
  }, [isMinimized]);
  
  // Scroll to bottom of messages
  const scrollToBottom = useCallback((behavior = 'smooth') => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior });
    }
  }, []);
  
  // Handle scroll events
  const handleScroll = useCallback(() => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isAtBottom = scrollHeight - (scrollTop + clientHeight) < 50;
      setShowScrollToBottom(!isAtBottom);
    }
  }, []);
  
  // Auto-scroll when new messages arrive or chat is opened
  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom('auto');
    }
  }, [messages, isOpen, isMinimized, scrollToBottom]);
  
  // Add scroll event listener
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);
  
  // Don't render if chat is closed and not minimized or device detection is not ready
  if ((!isOpen && !isMinimized) || !deviceReady) {
    return null;
  }
  
  return (
    <div className={`chat-window ${isExpanded ? 'expanded' : ''} ${isMinimized ? 'minimized' : ''} ${isOpen ? 'open' : ''}`}>
      <div className="chat-header">
        <div className="chat-header-content" onClick={toggleMinimize}>
          {showContactForm && (
            <button 
              className="back-button"
              onClick={(e) => {
                e.stopPropagation();
                setContextShowForm(false);
              }}
              aria-label="Back to chat"
            >
              <FaArrowLeft />
            </button>
          )}
          <div className="chat-title">
            {!showContactForm && <FaRobot className="chat-icon" />}
            <span>{showContactForm ? 'Contact Support' : 'UniTrade Assistant'}</span>
          </div>
          <div className="chat-actions">
            <button 
              className="chat-action-btn" 
              onClick={toggleMinimize}
              aria-label={isMinimized ? 'Maximize chat' : 'Minimize chat'}
            >
              {isMinimized ? <FaExpand /> : <FaMinus />}
            </button>
            <button 
              className="chat-action-btn close-btn"
              onClick={handleCloseChat}
              aria-label="Close chat"
            >
              <FaTimes />
            </button>
          </div>
        </div>
      </div>
      
      {!isMinimized && (
        <>
          <div className="chat-content">
            {showContactForm ? (
              <div className="chat-contact-form">
                <ContactForm 
                  onCancel={() => setContextShowForm(false)}
                  onSuccess={() => {
                    setContextShowForm(false);
                    // Add a thank you message to the chat
                    const thankYouMessage = {
                      id: 'msg_' + Date.now(),
                      text: "Thank you for contacting us! We'll get back to you as soon as possible.",
                      sender: 'bot',
                      timestamp: new Date().toISOString()
                    };
                    // Update messages with the thank you message
                    setMessages(prev => [...prev, thankYouMessage]);
                  }}
                  email={currentUser?.email}
                />
              </div>
            ) : (
              <div className="chat-messages" ref={messagesContainerRef}>
                {messageHistory.map((message) => (
                  <div
                    key={message.id}
                    className={`message ${message.sender}`}
                  >
                    <div className="message-content">
                      {message.text}
                      <span className="message-time">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                    {message.sender === 'bot' && message.typing && (
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
            
            {!showContactForm && (
              <form 
                className="chat-input-container"
                onSubmit={handleSendMessage}
              >
                <input
                  type="text"
                  className="chat-input"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your message..."
                  disabled={isSending}
                  aria-label="Type your message"
                />
                <button 
                  type="submit" 
                  className="send-button"
                  disabled={!inputMessage.trim() || isSending}
                  aria-label="Send message"
                >
                  {isSending ? (
                    <Spinner animation="border" size="sm" aria-hidden="true" />
                  ) : (
                    <FaPaperPlane aria-hidden="true" />
                  )}
                </button>
              </form>
            )}
          </div>
          
          {showScrollToBottom && (
            <button 
              className="scroll-to-bottom"
              onClick={() => scrollToBottom('smooth')}
              aria-label="Scroll to bottom"
            >
              ↓
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default ChatWindow;
