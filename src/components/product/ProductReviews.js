import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Form, Alert, Badge, ProgressBar } from 'react-bootstrap';
import { FaStar, FaRegStar, FaThumbsUp, FaFlag, FaEdit, FaTrash } from 'react-icons/fa';
import { useReviews } from '../../contexts/ReviewContext';
import { useAuth } from '../../contexts/AuthContext';

const ProductReviews = ({ productId }) => {
  const { 
    getProductReviews, 
    getProductRating, 
    hasUserReviewed, 
    addReview, 
    editReview, 
    deleteReview, 
    markReviewHelpful, 
    reportReview,
    loading, 
    error 
  } = useReviews();
  
  const { currentUser } = useAuth();
  
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState({ average: 0, count: 0 });
  const [showAddReview, setShowAddReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [sortBy, setSortBy] = useState('date');
  const [filterRating, setFilterRating] = useState(0);
  
  // Form state
  const [formRating, setFormRating] = useState(5);
  const [formTitle, setFormTitle] = useState('');
  const [formComment, setFormComment] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  
  // Load reviews
  useEffect(() => {
    if (productId) {
      const productReviews = getProductReviews(productId);
      setReviews(Array.isArray(productReviews) ? productReviews : []);
      
      const productRating = getProductRating(productId);
      if (productRating) {
        setRating(productRating);
      }
    }
  }, [productId, getProductReviews, getProductRating]);
  
  // Reset form when closing
  useEffect(() => {
    if (!showAddReview && !editingReviewId) {
      setFormRating(5);
      setFormTitle('');
      setFormComment('');
      setFormError('');
      setFormSuccess('');
    }
  }, [showAddReview, editingReviewId]);
  
  // Load review data for editing
  useEffect(() => {
    if (editingReviewId) {
      const review = reviews.find(r => r.id === editingReviewId);
      if (review) {
        setFormRating(review.rating);
        setFormTitle(review.title);
        setFormComment(review.comment);
      }
    }
  }, [editingReviewId, reviews]);
  
  // Handle form submission
  const handleSubmitReview = (e) => {
    e.preventDefault();
    
    // Validate form
    if (formRating < 1 || formRating > 5) {
      setFormError('Please select a rating');
      return;
    }
    
    if (!formTitle.trim()) {
      setFormError('Please enter a title');
      return;
    }
    
    if (!formComment.trim()) {
      setFormError('Please enter a comment');
      return;
    }
    
    setFormError('');
    
    const reviewData = {
      rating: formRating,
      title: formTitle,
      comment: formComment
    };
    
    if (editingReviewId) {
      // Edit existing review
      const success = editReview(editingReviewId, reviewData);
      
      if (success) {
        setFormSuccess('Your review has been updated');
        
        // Refresh reviews
        setReviews(getProductReviews(productId));
        setRating(getProductRating(productId));
        
        // Clear form after 2 seconds
        setTimeout(() => {
          setEditingReviewId(null);
          setFormSuccess('');
        }, 2000);
      }
    } else {
      // Add new review
      const newReview = addReview(productId, reviewData);
      
      if (newReview) {
        setFormSuccess('Your review has been added');
        
        // Refresh reviews
        setReviews(getProductReviews(productId));
        setRating(getProductRating(productId));
        
        // Clear form after 2 seconds
        setTimeout(() => {
          setShowAddReview(false);
          setFormSuccess('');
        }, 2000);
      }
    }
  };
  
  // Handle delete review
  const handleDeleteReview = (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      const success = deleteReview(reviewId);
      
      if (success) {
        // Refresh reviews
        setReviews(getProductReviews(productId));
        setRating(getProductRating(productId));
      }
    }
  };
  
  // Handle mark helpful
  const handleMarkHelpful = (reviewId) => {
    markReviewHelpful(reviewId);
    
    // Refresh reviews
    setReviews(getProductReviews(productId));
  };
  
  // Handle report review
  const handleReportReview = (reviewId) => {
    if (window.confirm('Are you sure you want to report this review?')) {
      reportReview(reviewId);
      
      // Refresh reviews
      setReviews(getProductReviews(productId));
    }
  };
  
  // Filter and sort reviews
  const filteredAndSortedReviews = React.useMemo(() => {
    let filtered = [...reviews];
    
    // Apply rating filter
    if (filterRating > 0) {
      filtered = filtered.filter(review => review.rating === filterRating);
    }
    
    // Apply sorting
    return filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.date) - new Date(a.date);
      } else if (sortBy === 'rating_high') {
        return b.rating - a.rating;
      } else if (sortBy === 'rating_low') {
        return a.rating - b.rating;
      } else if (sortBy === 'helpful') {
        return b.helpful - a.helpful;
      }
      return 0;
    });
  }, [reviews, sortBy, filterRating]);
  
  // Calculate rating distribution
  const ratingDistribution = React.useMemo(() => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    reviews.forEach(review => {
      distribution[review.rating]++;
    });
    
    return distribution;
  }, [reviews]);
  
  // Render stars
  const renderStars = (count, interactive = false) => {
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      if (interactive) {
        stars.push(
          <span 
            key={i}
            onClick={() => setFormRating(i)}
            className="star-rating-interactive"
            style={{ cursor: 'pointer' }}
          >
            {i <= formRating ? (
              <FaStar className="text-warning" />
            ) : (
              <FaRegStar className="text-warning" />
            )}
          </span>
        );
      } else {
        stars.push(
          <span key={i}>
            {i <= count ? (
              <FaStar className="text-warning" />
            ) : (
              <FaRegStar className="text-warning" />
            )}
          </span>
        );
      }
    }
    
    return stars;
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  return (
    <Card className="shadow-sm mb-4">
      <Card.Body>
        <h4 className="mb-4">Customer Reviews</h4>
        
        {error && <Alert variant="danger">{error}</Alert>}
        
        {loading ? (
          <div className="text-center py-4">
            <p>Loading reviews...</p>
          </div>
        ) : (
          <>
            {/* Rating Summary */}
            <Row className="mb-4">
              <Col md={4} className="text-center mb-3 mb-md-0">
                <div className="display-4 fw-bold">{rating.average}</div>
                <div className="mb-2">{renderStars(rating.average)}</div>
                <div className="text-muted">{rating.count} {rating.count === 1 ? 'review' : 'reviews'}</div>
              </Col>
              
              <Col md={8}>
                <div className="rating-bars">
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = ratingDistribution[star] || 0;
                    const percentage = rating.count > 0 ? (count / rating.count) * 100 : 0;
                    
                    return (
                      <div 
                        key={star} 
                        className={`d-flex align-items-center mb-2 rating-bar-item ${filterRating === star ? 'active' : ''}`}
                        onClick={() => setFilterRating(star)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="me-2" style={{ width: '60px' }}>
                          <span className="fw-bold">{star}</span> {star === 1 ? 'star' : 'stars'}
                        </div>
                        <ProgressBar 
                          now={percentage} 
                          className="flex-grow-1 me-2" 
                          style={{ height: '10px' }}
                          variant={filterRating === star ? 'primary' : 'warning'}
                        />
                        <div style={{ width: '40px' }} className="text-end">
                          <small className="text-muted">{count}</small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Col>
            </Row>
            
            {/* Add Review Button */}
            {currentUser && productId && !error && !hasUserReviewed(productId) && !showAddReview && !editingReviewId && (
              <div className="mb-4">
                <Button 
                  variant="primary"
                  onClick={() => setShowAddReview(true)}
                >
                  Write a Review
                </Button>
              </div>
            )}
            
            {/* Add/Edit Review Form */}
            {(showAddReview || editingReviewId) && (
              <Card className="mb-4 border-primary">
                <Card.Body>
                  <h5 className="mb-3">{editingReviewId ? 'Edit Your Review' : 'Write a Review'}</h5>
                  
                  {formError && <Alert variant="danger">{formError}</Alert>}
                  {formSuccess && <Alert variant="success">{formSuccess}</Alert>}
                  
                  <Form onSubmit={handleSubmitReview}>
                    <Form.Group className="mb-3">
                      <Form.Label>Rating</Form.Label>
                      <div className="mb-2 fs-4">
                        {renderStars(formRating, true)}
                      </div>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Title</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Summarize your experience"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        maxLength={100}
                        required
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Review</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        placeholder="Tell others about your experience with this product"
                        value={formComment}
                        onChange={(e) => setFormComment(e.target.value)}
                        maxLength={1000}
                        required
                      />
                      <Form.Text className="text-muted">
                        {formComment.length}/1000 characters
                      </Form.Text>
                    </Form.Group>
                    
                    <div className="d-flex gap-2">
                      <Button 
                        variant="primary" 
                        type="submit"
                      >
                        {editingReviewId ? 'Update Review' : 'Submit Review'}
                      </Button>
                      <Button 
                        variant="outline-secondary"
                        onClick={() => {
                          if (editingReviewId) {
                            setEditingReviewId(null);
                          } else {
                            setShowAddReview(false);
                          }
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </Form>
                </Card.Body>
              </Card>
            )}
            
            {/* Filter and Sort */}
            {reviews.length > 0 && (
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex flex-wrap gap-2">
                  <Form.Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-auto"
                  >
                    <option value="date">Most Recent</option>
                    <option value="rating_high">Highest Rating</option>
                    <option value="rating_low">Lowest Rating</option>
                    <option value="helpful">Most Helpful</option>
                  </Form.Select>
                  
                  <Form.Select
                    value={filterRating}
                    onChange={(e) => setFilterRating(parseInt(e.target.value))}
                    className="w-auto"
                  >
                    <option value="0">All Ratings</option>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </Form.Select>
                </div>
                {filterRating > 0 && (
                  <Button variant="link" size="sm" onClick={() => setFilterRating(0)}>
                    Clear Filter
                  </Button>
                )}
              </div>
            )}


            )}
            
            {/* Reviews List */}
            {filteredAndSortedReviews.length === 0 ? (
              <div className="text-center py-4">
                <p className="mb-0">No reviews yet</p>
                {filterRating > 0 && (
                  <small className="text-muted">
                    Try adjusting your filter
                  </small>
                )}
              </div>
            ) : (
              filteredAndSortedReviews.map(review => (
                <Card key={review.id} className="mb-3 border-0 shadow-sm">
                  <Card.Body>
                    <div className="d-flex justify-content-between mb-2">
                      <div className="d-flex align-items-center">
                        <img 
                          src={review.userAvatar} 
                          alt={review.userName}
                          width="40"
                          height="40"
                          className="rounded-circle me-2"
                        />
                        <div>
                          <div className="fw-bold">{review.userName}</div>
                          <small className="text-muted">{formatDate(review.date)}</small>
                        </div>
                      </div>
                      <div>
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    
                    <h5 className="mb-2">{review.title}</h5>
                    <p className="mb-3">{review.comment}</p>
                    
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <Button 
                          variant="link" 
                          className="text-muted p-0 me-3"
                          onClick={() => handleMarkHelpful(review.id)}
                          disabled={!currentUser}
                        >
                          <FaThumbsUp className="me-1" /> Helpful ({review.helpful})
                        </Button>
                        
                        {currentUser && review.userId !== currentUser.id && !review.reported && (
                          <Button 
                            variant="link" 
                            className="text-muted p-0"
                            onClick={() => handleReportReview(review.id)}
                          >
                            <FaFlag className="me-1" /> Report
                          </Button>
                        )}
                        
                        {review.reported && (
                          <Badge bg="danger" className="ms-2">Reported</Badge>
                        )}
                      </div>
                      
                      {currentUser && review.userId === currentUser.id && (
                        <div>
                          <Button 
                            variant="link" 
                            className="text-primary p-0 me-3"
                            onClick={() => setEditingReviewId(review.id)}
                          >
                            <FaEdit className="me-1" /> Edit
                          </Button>
                          <Button 
                            variant="link" 
                            className="text-danger p-0"
                            onClick={() => handleDeleteReview(review.id)}
                          >
                            <FaTrash className="me-1" /> Delete
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              ))
            )}
          </>
        )}
      </Card.Body>
    </Card>
  );
};

export default ProductReviews;
