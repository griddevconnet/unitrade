import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaEye, FaShoppingCart, FaTag, FaUniversity, FaStar, FaMoneyBillWave } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import './ProductCard.css';

const ProductCard = ({ product, isPreview = false }) => {
  const { currentUser } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();

  const handleViewProduct = (e) => {
    if (isPreview) {
      e.preventDefault();
      return;
    }
    navigate(`/products/${product.id}`);
  };

  // States for UI effects
  const [inWishlist, setInWishlist] = useState(false);
  const [showAddedToCart, setShowAddedToCart] = useState(false);

  useEffect(() => {
    if (currentUser && product) {
      setInWishlist(isInWishlist(product.id));
    }
  }, [currentUser, product, isInWishlist]);



  // Handle add to cart
  const handleAddToCart = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    addToCart(product);
    setShowAddedToCart(true);
    setTimeout(() => setShowAddedToCart(false), 2000);
  };

  // Handle wishlist toggle
  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  // Get product image
  const getProductImage = () => {
    if (product.imageUrl && typeof product.imageUrl === 'string' && product.imageUrl.trim() !== '') {
      return product.imageUrl;
    }
    if (product.image && typeof product.image === 'string' && product.image.trim() !== '') {
      return product.image;
    }
    if (Array.isArray(product.images) && product.images.length > 0) {
      // If images are objects with an 'image' property (from backend)
      if (typeof product.images[0] === 'object' && product.images[0].image) {
        return product.images[0].image;
      }
      // If images are strings (legacy/mock)
      const validImage = product.images.find(img => img && typeof img === 'string' && img.trim() !== '');
      if (validImage) return validImage;
    }
    // Fallback to placeholder
    const seed = product.id || Math.random().toString(36).substring(7);
    return `https://picsum.photos/seed/${seed}/400/300`;
  };
  
  // Get condition class and label
  const getConditionInfo = () => {
    const condition = (product.condition || '').toLowerCase();
    let className = 'new-condition';
    let label = 'New';
    
    if (condition.includes('new')) {
      className = 'new-condition';
      label = 'New';
    } else if (condition.includes('like new')) {
      className = 'like-new-condition';
      label = 'Like New';
    } else if (condition.includes('good')) {
      className = 'good-condition';
      label = 'Good';
    } else if (condition.includes('fair')) {
      className = 'fair-condition';
      label = 'Fair';
    } else if (condition.includes('poor')) {
      className = 'poor-condition';
      label = 'Poor';
    }
    
    return { className, label: product.condition || label };
  };

  const { className: conditionClass, label: conditionLabel } = getConditionInfo();
  const productImage = getProductImage();
  
  // Format price
  const formatPrice = (price) => {
    if (typeof price === 'string') {
      return price.includes('GH₵') ? price : `GH₵${price}`;
    }
    return `GH₵${parseFloat(price || 0).toFixed(2)}`;
  };

  const CardWrapper = ({ children }) => {
    const handleCardClick = (e) => {
      // If it's a preview, we do nothing and let the parent handler take over.
      if (isPreview) {
        return;
      }
      // If it's a real card, we prevent any parent handlers and navigate.
      e.preventDefault();
      e.stopPropagation();
      navigate(`/products/${product.id}`);
    };

    if (isPreview) {
      // For the preview, we just render a div. The parent component will wrap this
      // with its own onClick handler for the file upload.
      return <div className="product-card-container">{children}</div>;
    }

    // For a real card, we use a Link for navigation and semantics.
    return (
      <Link to={`/products/${product.id}`} onClick={handleCardClick} className="product-card-container text-decoration-none">
        {children}
      </Link>
    );
  };

  return (
    <CardWrapper>
      {/* Product Image - No overlays */}
      <div className="product-image-wrapper">
        <img 
          src={productImage} 
          alt={product.name} 
          className="product-image-fresh"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://picsum.photos/400/300?grayscale';
          }}
        />
      </div>

      {/* Product Info Section - All elements below image */}
      <div className="product-info-section">
        {/* Product Title and Seller Type */}
        <div className="product-header">
          <h3 className="product-title-fresh">{product.name}</h3>
          {product.seller?.type && (
            <Badge 
              className={`seller-badge ${product.seller.type === 'student' ? 'student' : 'pro'}`}
            >
              <FaUniversity className="seller-icon" />
              {product.seller.type === 'student' ? 'Student' : 'Pro'}
            </Badge>
          )}
        </div>
        
        {/* Condition Badge */}
        <div className="product-meta">
          <Badge className={`condition-badge-fresh ${conditionClass}`}>
            <FaTag className="condition-icon" /> {conditionLabel}
          </Badge>
        </div>
        
        {/* Price and Action Row */}
        <div className="price-action-row">
          <div className="price-container-fresh">
            <span className="current-price-fresh">{formatPrice(product.price)}</span>
            {/* Commented out - backend doesn't provide originalPrice
            {product.originalPrice && (
              <span className="original-price-fresh">{formatPrice(product.originalPrice)}</span>
            )}
            */}
          </div>
          
          <div className="action-buttons">
            <button 
              className={`wishlist-button ${inWishlist ? 'active' : ''}`} 
              onClick={handleWishlistToggle}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              {inWishlist ? <FaHeart /> : <FaRegHeart />}
            </button>
            
            <button 
              className="cart-button"
              onClick={handleAddToCart}
              aria-label="Add to cart"
            >
              <FaShoppingCart />
            </button>
          </div>
        </div>
        
        {/* View Product Button */}
        <Button
          variant="primary"
          className="view-product-btn"
          onClick={handleViewProduct}
        >
          <FaEye className="view-icon" /> View Product
        </Button>
      </div>
      
      {/* Added to Cart Animation */}
      {showAddedToCart && (
        <div className="added-to-cart-animation">
          <FaShoppingCart className="added-icon" />
          <span>Added!</span>
        </div>
      )}
    </CardWrapper>
  );
};

export default ProductCard;
