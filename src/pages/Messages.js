import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Form, Button, ListGroup, Badge, Alert, Image, Modal, Spinner } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaPaperPlane, FaTrash, FaArrowLeft, FaClock, FaCheck, FaCheckDouble, FaImage, FaExclamationTriangle } from 'react-icons/fa';
import Layout from '../components/layout/Layout';
import { useMessages } from '../contexts/MessageContext';
import { useAuth } from '../contexts/AuthContext';
import './Messages.css'; 

const getDisplayName = (user) => {
  if (!user) return 'Unknown';
  if (user.first_name || user.last_name) {
    return `${user.first_name || ''} ${user.last_name || ''}`.trim();
  }
  return user.email || 'Unknown';
};

// Add helper for avatar initial
const getAvatarInitial = (user) => {
  return getDisplayName(user).charAt(0).toUpperCase() || 'U';
};

const Messages = () => {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { conversations, loading, error, getConversationById, sendMessage, deleteConversation } = useMessages();
  const { currentUser } = useAuth();
  
  const [activeConversation, setActiveConversation] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const messagesEndRef = useRef(null);

  console.log('conversationId from useParams:', conversationId);

  useEffect(() => {
    if (conversationId) {
      const numId = Number(conversationId);
      const conversation = conversations.find(c => c.id === numId);
      console.log('Effect: conversationId', conversationId, 'Found conversation:', conversation);
      setActiveConversation(conversation);
    } else {
      setActiveConversation(null);
    }
  }, [conversationId, conversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages]);

  useEffect(() => {
    console.log('All conversations:', conversations);
  }, [conversations]);

  useEffect(() => {
    if (activeConversation) {
      console.log('Active conversation:', activeConversation);
    }
  }, [activeConversation]);

  const getOtherParticipant = (conversation) => {
    if (!conversation || !currentUser) return null;
    if (conversation.buyer && conversation.buyer.id === currentUser.id) {
      return conversation.seller;
    }
    if (conversation.seller && conversation.seller.id === currentUser.id) {
      return conversation.buyer;
    }
    return conversation.seller;
  };

  const getMessageStatusIcon = (status) => {
    switch (status) {
      case 'sent':
        return <FaClock className="text-secondary" />;
      case 'delivered':
        return <FaCheck className="text-info" />;
      case 'read':
        return <FaCheckDouble className="text-success" />;
      default:
        return null;
    }
  };

  const handleSelectConversation = (id) => {
    const convo = getConversationById(id);
    console.log('Selected conversation:', convo);
    navigate(`/messages/${id}`);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;
    const updatedThread = await sendMessage(activeConversation.id, newMessage);
    if (updatedThread) setActiveConversation(updatedThread);
    setNewMessage('');
  };

  const handleDeleteConversation = async () => {
    if (!activeConversation) return;
    await deleteConversation(activeConversation.id);
    setShowDeleteConfirm(false);
    navigate('/messages');
  };
  
  const DeleteConfirmationModal = ({ show, onHide, onConfirm }) => (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Confirm Deletion</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Are you sure you want to delete this entire conversation? This action cannot be undone.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>Delete</Button>
      </Modal.Footer>
    </Modal>
  );

  return (
    <Layout>
      <Container fluid className="messages-page h-100 fade-in">
        <Row className="g-0 h-100">
          {/* Conversations List */}
          <Col md={4} className={`conversations-list-col h-100 ${activeConversation ? 'd-none d-md-block' : ''}`}>
            <Card className="shadow-sm h-100 border-0">
              <Card.Header className="fw-bold">Conversations</Card.Header>
              {loading && (
                <div className="loading-messages text-center">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-3">Loading conversations...</p>
                </div>
              )}
              {error && (
                <Alert variant="danger" className="m-3">
                  <FaExclamationTriangle className="me-2" />
                  {error}
                </Alert>
              )}
              <ListGroup variant="flush" className="flex-grow-1 overflow-auto">
                {conversations.map(convo => {
                  const otherParticipant = getOtherParticipant(convo);
                  const lastMessage = convo.messages[convo.messages.length - 1];
                  return (
                    <ListGroup.Item 
                      key={convo.id} 
                      action 
                      active={convo.id === activeConversation?.id}
                      onClick={() => handleSelectConversation(convo.id)}
                      className="conversation-item"
                    >
                      <div className="d-flex justify-content-between">
                        <div className="d-flex align-items-center">
                          <div className="avatar-circle">{getAvatarInitial(otherParticipant)}</div>
                          <div className="flex-grow-1">
                            <h6 className="mb-0">{getDisplayName(otherParticipant)}</h6>
                            <p className="text-muted mb-0 text-truncate" style={{maxWidth: '150px'}}>{lastMessage?.content}</p>
                          </div>
                        </div>
                        <div className="text-end">
                          <div className="d-flex align-items-center">
                            <small className="text-muted">{lastMessage?.timestamp}</small>
                            {lastMessage?.status && (
                              <span className="message-status ms-2">
                                {getMessageStatusIcon(lastMessage.status)}
                              </span>
                            )}
                          </div>
                          {convo.unreadCount > 0 && <Badge pill bg="primary" className="ms-2">{convo.unreadCount}</Badge>}
                        </div>
                      </div>
                    </ListGroup.Item>
                  );
                })}
              </ListGroup>
            </Card>
          </Col>
          {/* Active Conversation */}
          <Col md={8} className={`h-100 d-flex flex-column ${!activeConversation ? 'd-none d-md-flex' : ''}`}>
            <Card className="shadow-sm flex-grow-1">
              {!activeConversation ? (
                <div className="messages-placeholder d-flex h-100 justify-content-center align-items-center fade-in">
                  <div className="text-center">
                    <FaPaperPlane size={40} className="text-muted mb-3" />
                    <h5>Select a conversation</h5>
                    <p className="text-muted">Messages will appear here.</p>
                  </div>
                </div>
              ) : (
                <div className="active-conversation d-flex flex-column h-100 fade-in">
                  <Card.Header className="bg-white border-bottom d-flex justify-content-between align-items-center py-3">
                    <div className="d-flex align-items-center">
                      <Button variant="link" className="d-md-none me-2" onClick={() => navigate('/messages')}><FaArrowLeft /></Button>
                      <div className="avatar-circle">{getAvatarInitial(getOtherParticipant(activeConversation))}</div>
                      <div className="d-flex flex-column">
                        <h6 className="mb-1">{getDisplayName(getOtherParticipant(activeConversation))}</h6>
                        <div className="product-info d-flex align-items-center">
                          <Image 
                            src={activeConversation.product?.images?.[0]?.image ? activeConversation.product.images[0].image : 'https://via.placeholder.com/40?text=No+Image'}
                            alt={activeConversation.product?.name || 'No Product'}
                            className="me-2"
                            style={{ width: '40px', height: '40px' }}
                          />
                          <div className="d-flex align-items-center">
                            {activeConversation.product?.name && (
                              <Link to={`/products/${activeConversation.product.id}`} className="text-sm text-decoration-none me-2">
                                {activeConversation.product.name}
                              </Link>
                            )}
                            {activeConversation.product?.price && (
                              <small className="text-muted">GH₵{Number(activeConversation.product.price).toFixed(2)}</small>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline-danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
                      <FaTrash />
                    </Button>
                  </Card.Header>

                  <Card.Body className="message-window overflow-auto p-3">
                    {activeConversation.messages.length === 0 ? (
                      <div className="text-center py-5">
                        <FaImage size={40} className="text-muted mb-3" />
                        <h5 className="mb-3">No messages yet</h5>
                        <p className="text-muted mb-4">Start the conversation by sending a message!</p>
                      </div>
                    ) : (
                      activeConversation.messages.map((msg, index) => (
                        <div key={index} className={`message-bubble-wrapper d-flex ${msg.sender.id === currentUser.id ? 'justify-content-end' : 'justify-content-start'}`}>
                          <div className={`message-bubble ${msg.sender.id === currentUser.id ? 'sent' : 'received'} fade-in-up`}>
                            <p className="mb-0">{msg.content}</p>
                            <div className="d-flex align-items-center justify-content-end">
                              <small className="text-muted">{msg.timestamp}</small>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </Card.Body>

                  <Card.Footer className="bg-white message-input">
                    <Form onSubmit={handleSendMessage} className="d-flex">
                      <Form.Control
                        type="text"
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        className="me-2"
                      />
                      <Button 
                        type="submit" 
                        variant="primary" 
                        disabled={!newMessage.trim()}
                      >
                        <FaPaperPlane />
                      </Button>
                    </Form>
                  </Card.Footer>
                </div>
              )}
            </Card>
          </Col>
        </Row>
      </Container>
      <DeleteConfirmationModal 
        show={showDeleteConfirm}
        onHide={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConversation}
      />
    </Layout>
  );
};

export default Messages;