import React, { useState } from 'react';
import { Navbar, Nav, Container, Button, NavDropdown, Image } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaStore, FaBox, FaEnvelope, FaCog, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa';
import { FaUserCircle } from 'react-icons/fa';
import SearchBar from '../common/SearchBar';
import logoImage from '../../assets/logo.png';
import { useAuth } from '../../contexts/AuthContext';
import './Navbar.css';

const SellerNavbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const handleSearch = (query) => {
    if (query.trim()) {
      navigate(`/seller/products?search=${encodeURIComponent(query)}`);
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
    <Navbar expand="lg" className="mb-4 navbar-shadow navbar-gradient">
      <Container>
        {/* UniTrade Logo/Brand */}
        
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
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
        
        <Navbar.Collapse id="basic-navbar-nav" className={mobileMenuOpen ? "show" : ""}>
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
          <Nav className="ms-auto">
            {/* User Dropdown - Desktop Only */}
            <div className="d-none d-lg-block">
              <NavDropdown 
                title={
                <>
                  <FaUser className="me-2" />
                  {currentUser && <span>{currentUser.first_name}</span>}
                </>
              } 
                id="seller-nav-dropdown"
                align="end"
              >
              <NavDropdown.Item as={Link} to="/profile">
                <FaUser className="me-2" /> Profile
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/seller/dashboard">
                <FaTachometerAlt className="me-2" /> Dashboard
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/seller/products">
                <FaStore className="me-2" /> My Products
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/seller/orders">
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
                  <Nav.Link as={Link} to="/seller/dashboard" className="py-2">
                    <FaTachometerAlt className="me-2" /> Dashboard
                  </Nav.Link>
                  <Nav.Link as={Link} to="/seller/products" className="py-2">
                    <FaStore className="me-2" /> My Products
                  </Nav.Link>
                  <Nav.Link as={Link} to="/seller/orders" className="py-2">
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

export default SellerNavbar;
