import React, { useState } from 'react';
import './Navbar.css';
import { Navbar, Nav, Container, Button, NavDropdown, Image } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaShoppingCart, FaHeart, FaBox, FaEnvelope, FaCog, FaSignOutAlt } from 'react-icons/fa';
import SearchBar from '../common/SearchBar';
import logoImage from '../../assets/logo.png';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';

const BuyerNavbar = () => {
  const { currentUser, logout } = useAuth();
  const { getItemCount } = useCart();
  const { wishlistItems } = useWishlist();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const handleSearch = (query) => {
    if (query.trim()) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    }
  };
  
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  return (
    <Navbar expand="lg" className="mb-4 navbar-shadow navbar-gradient buyer-navbar">
      <Container>
        {/* UniTrade Logo/Brand */}
        <Navbar.Brand as={Link} to="/" style={{ color: '#ffcc00', fontWeight: 'bold' }}>
          <Image 
            src={logoImage} 
            alt="UniTrade Logo" 
            height="25" 
            className="me-2" 
          />
          <span className="brand-text">UniTrade</span>
        </Navbar.Brand>
        
        {/* Mobile Account Icon with Username */}
        <div className="d-flex d-lg-none ms-auto">
          <div 
            className="nav-link d-flex align-items-center" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <FaUser className="me-1" />
            {currentUser && <span className="ms-1 small">{currentUser.first_name}</span>}
          </div>
        </div>

        <Navbar.Toggle aria-controls="basic-navbar-nav" className="d-none" />
        
        <Navbar.Collapse id="basic-navbar-nav" className={mobileMenuOpen ? "show" : ""} >
          {/* Search Bar - Desktop */}
          <div className="d-none d-lg-flex justify-content-center flex-grow-1 mx-lg-3">
            <div style={{ maxWidth: '450px', width: '100%' }}>
              <SearchBar 
                placeholder="Search products..."
                className="w-100"
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={handleSearch}
              />
            </div>
          </div>
          
          {/* User Menu */}
          <Nav className="ms-auto align-items-center">
            {/* Cart Icon */}
            <Nav.Link as={Link} to="/cart" className="me-2 buyer-icon-link">
              <FaShoppingCart className="buyer-nav-icon" />
              {getItemCount() > 0 && (
                <span className="badge bg-primary rounded-pill ms-1">
                  {getItemCount()}
                </span>
              )}
            </Nav.Link>
            
            {/* Wishlist Icon */}
            <Nav.Link as={Link} to="/wishlist" className="me-2 buyer-icon-link">
              <FaHeart className="buyer-nav-icon" />
              {wishlistItems.length > 0 && (
                <span className="badge bg-danger rounded-pill ms-1">
                  {wishlistItems.length}
                </span>
              )}
            </Nav.Link>
            
            {/* User Dropdown - Desktop Only */}
            <div className="d-none d-lg-block">
              <NavDropdown 
                title={
                <>
                  <FaUser className="me-2 buyer-nav-icon" />
                  {currentUser && <span className="buyer-nav-username">{currentUser.first_name}</span>}
                </>
              } 
                id="buyer-nav-dropdown"
                align="end"
              >
                <NavDropdown.Item as={Link} to="/profile">
                  <FaUser className="me-2" /> Profile
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/cart">
                  <FaShoppingCart className="me-2" /> Cart
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/wishlist">
                  <FaHeart className="me-2" /> Wishlist
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/orders">
                  <FaBox className="me-2" /> Orders
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/messages">
                  <FaEnvelope className="me-2" /> Messages
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/settings">
                  <FaCog className="me-2" /> Settings
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  <FaSignOutAlt className="me-2" /> Logout
                </NavDropdown.Item>
              </NavDropdown>
            </div>
            
            {/* Mobile Menu Items - Only visible when mobile menu is open */}
            <div className="d-lg-none w-100 mt-3">
              {mobileMenuOpen && (
                <div className="mobile-menu-items">
                  <Nav.Link as={Link} to="/profile" className="py-2">
                    <FaUser className="me-2" /> Profile
                  </Nav.Link>
                  <Nav.Link as={Link} to="/cart" className="py-2">
                    <FaShoppingCart className="me-2" /> Cart
                  </Nav.Link>
                  <Nav.Link as={Link} to="/wishlist" className="py-2">
                    <FaHeart className="me-2" /> Wishlist
                  </Nav.Link>
                  <Nav.Link as={Link} to="/orders" className="py-2">
                    <FaBox className="me-2" /> Orders
                  </Nav.Link>
                  <Nav.Link as={Link} to="/messages" className="py-2">
                    <FaEnvelope className="me-2" /> Messages
                  </Nav.Link>
                  <Nav.Link as={Link} to="/settings" className="py-2">
                    <FaCog className="me-2" /> Settings
                  </Nav.Link>
                  <hr className="my-2" />
                  <Nav.Link onClick={handleLogout} className="py-2">
                    <FaSignOutAlt className="me-2" /> Logout
                  </Nav.Link>
                </div>
              )}
            </div>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default BuyerNavbar;
