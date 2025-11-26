import React, { useState, useEffect, useRef } from 'react';
import { Row, Col, Card, ListGroup, Badge, Button, Form, Alert } from 'react-bootstrap';
import { 
  FaComments, 
  FaPaperPlane, 
  FaRobot, 
  FaUser, 
  FaHeadset, 
  FaExchangeAlt, 
  FaSignOutAlt
} from 'react-icons/fa';
import { useChat } from '../../../contexts/ChatContext';
import './AdminChatPanel.css';

const AdminChatPanel = () => {
  const { 
    conversations, 
    activeConversationId, 
    setActiveConversationId,
    adminTakeovers,
    takeOverConversation,
    handOverToBot,
    sendMessage,
    unreadMessages,
  } = useChat();
  
  const [inputMessage, setInputMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messageEndRef = useRef(null);
  
  // Auto-scroll to bottom of messages when changing conversation or new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [activeConversationId, conversations]);
  
  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  // Get all conversations across all users in a flat structure
  const getAllConversations = () => {
    const allConversations = [];
    
    Object.entries(conversations).forEach(([userId, userConversations]) => {
      Object.entries(userConversations).forEach(([convId, conversation]) => {
        // Get last message for preview
        const lastMessage = conversation.messages[conversation.messages.length - 1];
        
        allConversations.push({
          userId,
          conversationId: convId,
          lastMessage,
          startedAt: conversation.startedAt,
          status: conversation.status,
          unreadCount: unreadMessages[convId] || 0
        });
      });
    });
    
    // Sort by newest first
    return allConversations.sort((a, b) => {
      const dateA = new Date(a.lastMessage?.timestamp || a.startedAt);
      const dateB = new Date(b.lastMessage?.timestamp || b.startedAt);
      return dateB - dateA;
    });
  };
  
  // Filter conversations by search term
  const filteredConversations = getAllConversations().filter(conv => {
    if (!searchTerm) return true;
    
    // Search by user ID or message content
    return (
      conv.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.lastMessage?.text.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });
  
  // Get messages for the active conversation
  const getActiveConversationMessages = () => {
    if (!activeConversationId) return [];
    
    // Find the conversation
    for (const userId in conversations) {
      if (conversations[userId][activeConversationId]) {
        return conversations[userId][activeConversationId].messages || [];
      }
    }
    
    return [];
  };
  
  // Get user ID for the active conversation
  const getActiveConversationUserId = () => {
    if (!activeConversationId) return null;
    
    for (const userId in conversations) {
      if (conversations[userId][activeConversationId]) {
        return userId;
      }
    }
    
    return null;
  };
  
  // Handle send message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeConversationId) return;
    
    sendMessage(inputMessage, true); // isAdmin=true
    setInputMessage('');
  };
  
  // Select a conversation
  const handleSelectConversation = (conversationId) => {
    setActiveConversationId(conversationId);
    
    // If there are unread messages and admin hasn't taken over, take over automatically
    if (unreadMessages[conversationId] && !adminTakeovers[conversationId]) {
      takeOverConversation(conversationId);
    }
  };
  
  return (
    <div className="admin-chat-container">
      <Card className="admin-chat-card">
        <Card.Header className="admin-chat-header">
          <h5 className="mb-0">
            <FaHeadset className="me-2" /> 
            Support Dashboard
          </h5>
        </Card.Header>
        
        <div className="admin-chat-content">
          <Row className="g-0 h-100">
            <Col md={4} className="border-end conversation-list-col">
              <div className="p-3">
                <Form.Control
                  type="text"
                  placeholder="Search conversations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mb-3"
                />
              </div>
              
              <ListGroup variant="flush" className="conversation-list">
                {filteredConversations.length === 0 ? (
                  <Alert variant="info" className="m-3">
                    No conversations found
                  </Alert>
                ) : (
                  filteredConversations.map((conv) => (
                    <ListGroup.Item
                      key={conv.conversationId}
                      action
                      active={activeConversationId === conv.conversationId}
                      onClick={() => handleSelectConversation(conv.conversationId)}
                      className="conversation-item"
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <div className="d-flex align-items-center">
                            <FaUser className="me-2 text-secondary" />
                            <span className="fw-bold">{conv.userId}</span>
                          </div>
                          <p className="text-truncate mb-0 small">
                            {conv.lastMessage?.text || 'New conversation'}
                          </p>
                          <small className="text-muted">
                            {new Date(conv.lastMessage?.timestamp || conv.startedAt).toLocaleString()}
                          </small>
                        </div>
                        <div>
                          {conv.unreadCount > 0 && (
                            <Badge bg="danger" pill>
                              {conv.unreadCount}
                            </Badge>
                          )}
                          {adminTakeovers[conv.conversationId] ? (
                            <Badge bg="success" className="ms-2">Admin</Badge>
                          ) : (
                            <Badge bg="secondary" className="ms-2">Bot</Badge>
                          )}
                        </div>
                      </div>
                    </ListGroup.Item>
                  ))
                )}
              </ListGroup>
            </Col>
            
            <Col md={8} className="chat-view-col">
              {activeConversationId ? (
                <>
                  <div className="chat-header-controls p-3 border-bottom d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="mb-0">
                        Chat with <span className="fw-bold">{getActiveConversationUserId()}</span>
                      </h6>
                      <div className="d-flex align-items-center">
                        <small className="text-muted">
                          Status: 
                        </small>
                        {adminTakeovers[activeConversationId] ? (
                          <Badge bg="success" className="ms-2">Admin Mode</Badge>
                        ) : (
                          <Badge bg="secondary" className="ms-2">Bot Mode</Badge>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      {adminTakeovers[activeConversationId] ? (
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => handOverToBot(activeConversationId)}
                          className="me-2"
                        >
                          <FaRobot className="me-1" /> Hand Over to Bot
                        </Button>
                      ) : (
                        <Button 
                          variant="outline-success" 
                          size="sm"
                          onClick={() => takeOverConversation(activeConversationId)}
                          className="me-2"
                        >
                          <FaHeadset className="me-1" /> Take Over
                        </Button>
                      )}
                      
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => setActiveConversationId(null)}
                      >
                        <FaSignOutAlt /> Close
                      </Button>
                    </div>
                  </div>
                  
                  <div className="messages-container p-3">
                    {getActiveConversationMessages().map((message) => (
                      <div
                        key={message.id}
                        className={`message ${message.sender === 'user' ? 'user-message' : ''} 
                                   ${message.sender === 'bot' ? 'bot-message' : ''} 
                                   ${message.sender === 'admin' ? 'admin-message' : ''} 
                                   ${message.sender === 'system' ? 'system-message' : ''}`}
                      >
                        {message.sender === 'user' && (
                          <div className="message-avatar user">
                            <FaUser />
                          </div>
                        )}
                        {message.sender === 'bot' && (
                          <div className="message-avatar bot">
                            <FaRobot />
                          </div>
                        )}
                        {message.sender === 'admin' && (
                          <div className="message-avatar admin">
                            <FaHeadset />
                          </div>
                        )}
                        <div className="message-content">
                          <p>{message.text}</p>
                          <small className="message-time">
                            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </small>
                        </div>
                      </div>
                    ))}
                    <div ref={messageEndRef} />
                  </div>
                  
                  <div className="chat-footer border-top p-3">
                    <Form onSubmit={handleSendMessage}>
                      <div className="d-flex">
                        <Form.Control
                          type="text"
                          placeholder="Type your reply..."
                          value={inputMessage}
                          onChange={(e) => setInputMessage(e.target.value)}
                          disabled={!adminTakeovers[activeConversationId]}
                        />
                        <Button 
                          type="submit" 
                          variant="primary" 
                          className="ms-2"
                          disabled={!adminTakeovers[activeConversationId]}
                        >
                          <FaPaperPlane />
                        </Button>
                      </div>
                      
                      {!adminTakeovers[activeConversationId] && (
                        <small className="text-danger mt-2 d-block">
                          You must take over the conversation before sending messages
                        </small>
                      )}
                    </Form>
                  </div>
                </>
              ) : (
                <div className="d-flex flex-column align-items-center justify-content-center h-100 text-center p-4">
                  <FaComments className="mb-3" style={{ fontSize: '3rem', opacity: 0.3 }} />
                  <h5>Select a conversation</h5>
                  <p className="text-muted">
                    Choose a conversation from the list to view messages and respond
                  </p>
                </div>
              )}
            </Col>
          </Row>
        </div>
      </Card>
    </div>
  );
};

export default AdminChatPanel;
