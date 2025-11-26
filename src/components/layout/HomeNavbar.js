import React, { useState, useEffect, useRef } from 'react';
import { Navbar, Nav, Container, Button, NavDropdown, Image, Form, FormControl } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaShoppingCart, FaHeart, FaBox, FaStore, FaChartBar, FaEnvelope, FaCog, FaSignOutAlt, FaSearch, FaUserCircle, FaShoppingBag, FaTachometerAlt, FaComments, FaUserCog, FaPowerOff, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useMobileMenu } from '../../contexts/MobileMenuContext';
import SearchBar from '../common/SearchBar';
import logoImage from '../../assets/logo.png';
import './Navbar.css';

const HomeNavbar = () => {
  const { currentUser, logout, userRole } = useAuth();
  const { getItemCount } = useCart();
  const navigate = useNavigate();
  const { isMobileMenuOpen: mobileMenuOpen, toggleMobileMenu: setMobileMenuOpen } = useMobileMenu();
  const [searchQuery, setSearchQuery] = useState('');
  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuOpen && 
          menuRef.current && 
          !menuRef.current.contains(event.target) &&
          toggleRef.current && 
          !toggleRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    // Add event listener when component mounts
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    // Clean up event listener when component unmounts
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [mobileMenuOpen]);
  
  const handleSearch = (e) => {
    e.preventDefault();
    const searchTerm = e.target.elements.search.value;
    navigate(`/products?search=${searchTerm}`);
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
    <div className="sticky-top">
      {/* Mobile menu backdrop overlay */}
      {mobileMenuOpen && (
        <div className="mobile-menu-backdrop" />
      )}

      {/* Main Navbar */}
      <Navbar expand="lg" className="navbar-shadow navbar-gradient">
        <Container className="position-relative d-flex align-items-center">
          {/* UniTrade Logo/Brand */}
          <Navbar.Brand as={Link} to="/" className="navbar-brand-container" style={{ flex: '0 0 auto' }}>
            <div className="d-flex align-items-center">
              <img 
                src={logoImage} 
                alt="UniTrade Logo" 
                className="navbar-logo"
              />
              <span className="brand-text">UniTrade</span>
            </div>
          </Navbar.Brand>
          
          {/* Search Bar - Desktop - Absolutely centered */}
          <div className="d-none d-lg-block position-absolute" style={{ 
            left: '50%', 
            transform: 'translateX(-50%)', 
            width: '450px',
            maxWidth: '40vw'
          }}>
            <SearchBar 
              placeholder="Search products..."
              className="w-100"
              value={searchQuery}
              onChange={setSearchQuery}
            />
          </div>
          
          {/* Mobile Menu Toggle with User Icon */}
          <div className="d-flex d-lg-none align-items-center">
            {/* User Icon - Only show when logged in */}
            {currentUser && (
              <Link to="/profile" className="nav-link me-2">
                <FaUser className="text-white" style={{ fontSize: '1.25rem' }} />
              </Link>
            )}
            {/* Mobile Menu Toggle */}
            <button 
              className="btn btn-link nav-link p-0 ms-1" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ cursor: 'pointer', textDecoration: 'none' }}
              aria-label="Toggle menu"
              ref={toggleRef}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              <div className="d-flex flex-column justify-content-around" style={{ width: '24px', height: '24px' }}>
                <span className="d-block bg-white rounded" style={{ height: '2px', width: '100%' }}></span>
                <span className="d-block bg-white rounded" style={{ height: '2px', width: '100%' }}></span>
                <span className="d-block bg-white rounded" style={{ height: '2px', width: '100%' }}></span>
              </div>
            </button>
          </div>
          
          <Navbar.Toggle 
            aria-controls="basic-navbar-nav" 
            className="d-none"
            style={{ display: 'none' }}
          >
            <span className="navbar-toggler-icon"></span>
          </Navbar.Toggle>
          
          <Navbar.Collapse 
            id="mobile-menu"
            ref={menuRef}
            className={`justify-content-end ${mobileMenuOpen ? "show" : ""}`}
            style={{ flex: '0 0 auto' }}
          >
            {/* Navigation Links */}
            <Nav className="ms-auto align-items-lg-center">
              {currentUser ? (
                <>
                  {/* Cart Icon (for buyers) */}
                  {userRole === 'buyer' && (
                    <Nav.Link as={Link} to="/cart" className="me-3">
                      <FaShoppingCart />
                      {getItemCount() > 0 && (
                        <span className="badge bg-primary rounded-pill ms-1">
                          {getItemCount()}
                        </span>
                      )}
                    </Nav.Link>
                  )}
                  
                  {/* Profile Link */}
                  <Nav.Link as={Link} to="/profile" className="d-none d-lg-block">
                    <FaUser />
                  </Nav.Link>
                  
                  {/* Mobile Menu Items - Only visible when mobile menu is open */}
                  <div className="d-lg-none w-100 mt-3">
                    {mobileMenuOpen && (
                      <div className="mobile-menu-items">
                        <Nav.Link as={Link} to="/profile" className="py-2">
                          <FaUserCircle className="me-2" /> Profile
                        </Nav.Link>
                        
                        {userRole === 'buyer' && (
                          <>
                            <Nav.Link as={Link} to="/wishlist" className="py-2">
                              <FaHeart className="me-2" /> Wishlist
                            </Nav.Link>
                            <Nav.Link as={Link} to="/orders" className="py-2">
                              <FaShoppingBag className="me-2" /> My Orders
                            </Nav.Link>
                          </>
                        )}
                        
                        {userRole === 'seller' && (
                          <>
                            <Nav.Link as={Link} to="/seller/dashboard" className="py-2">
                              <FaTachometerAlt className="me-2" /> Dashboard
                            </Nav.Link>
                            <Nav.Link as={Link} to="/seller/products" className="py-2">
                              <FaStore className="me-2" /> My Products
                            </Nav.Link>
                            <Nav.Link as={Link} to="/seller/orders" className="py-2">
                              <FaShoppingBag className="me-2" /> Orders
                            </Nav.Link>
                          </>
                        )}
                        
                        {userRole === 'admin' && (
                          <Nav.Link as={Link} to="/admin" className="py-2">
                            <FaChartBar className="me-2" /> Admin Dashboard
                          </Nav.Link>
                        )}
                        
                        <Nav.Link as={Link} to="/messages" className="py-2">
                          <FaComments className="me-2" /> Messages
                        </Nav.Link>
                        <Nav.Link as={Link} to="/settings" className="py-2">
                          <FaUserCog className="me-2" /> Settings
                        </Nav.Link>
                        <hr className="my-2" />
                        <Nav.Link onClick={handleLogout} className="py-2">
                          <FaPowerOff className="me-2" /> Logout
                        </Nav.Link>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Nav.Link as={Link} to="/login">
                    <FaSignInAlt className="me-2" /> Login
                  </Nav.Link>
                  <Nav.Link as={Link} to="/register">
                    <FaUserPlus className="me-2" /> Register
                  </Nav.Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      
      {/* Search Bar - Mobile - Outside Navbar */}
      <div 
        className={`d-lg-none py-2 border-bottom mobile-search-container ${mobileMenuOpen ? 'menu-open' : ''}`} 
        style={{ 
          background: 'linear-gradient(135deg, #4567b7, #2196f3)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      >
        <Container>
          <Form className="search-form" onSubmit={handleSearch}>
            <div className="search-container">
              <FormControl
                type="search"
                placeholder="Search products..."
                className={`search-bar ${searchQuery ? 'has-text' : ''}`}
                name="search"
                aria-label="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button 
                type="submit" 
                className={`search-button ${searchQuery ? 'd-none' : ''}`} 
                aria-label="Search"
              >
                <FaSearch className="search-icon" />
              </button>
            </div>
          </Form>
        </Container>
      </div>
    </div>
  );
};

export default HomeNavbar;
