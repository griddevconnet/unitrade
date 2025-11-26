import React from 'react';
import { Container } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import HomeNavbar from './HomeNavbar';
import BuyerNavbar from './BuyerNavbar';
import SellerNavbar from './SellerNavbar';
import AdminNavbar from './AdminNavbar';
import Footer from './Footer';

const Layout = ({ children }) => {
  const { currentUser, userRole } = useAuth();

  // Determine which navbar to show based on user role
  const renderNavbar = () => {
    if (!currentUser) {
      return <HomeNavbar />;
    }

    switch (userRole) {
      case 'admin':
        return <AdminNavbar />;
      case 'seller':
        return <SellerNavbar />;
      case 'buyer':
        return <BuyerNavbar />;
      default:
        return <HomeNavbar />;
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {renderNavbar()}
      <Container className="flex-grow-1 py-4">
        {children}
      </Container>
      <Footer />
    </div>
  );
};

export default Layout;
