import React, { useState, useEffect } from 'react';
import './firebase/config'; // Initialize Firebase
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
// Import styles
import './styles/App.css';
import './components/layout/MobileNavigation.css';
import './styles/DarkMode.css'; // Global dark mode styles
import './styles/InputFieldEnhancements.css'; // Global input field enhancements
import 'react-toastify/dist/ReactToastify.css';

// Context
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { MobileMenuProvider } from './contexts/MobileMenuContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { MessageProvider } from './contexts/MessageContext';
import { ReviewProvider } from './contexts/ReviewContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ChatProvider } from './contexts/ChatContext';
import ChatButton from './components/chatbot/user/ChatButton';
import Notification from './components/ui/Notification';
import { ToastContainer } from 'react-toastify';
import ChatWindow from './components/chatbot/user/ChatWindow';
import PageLoader from './components/ui/PageLoader';
import MobileNavigationSeller from './components/layout/MobileNavigation';
import MobileNavigationBuyer from './components/layout/MobileNavigationBuyer';
import useEnhancedDeviceDetection from './hooks/useEnhancedDeviceDetection';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import RegisterStep1 from './pages/RegisterStep1';
import RegisterStep2 from './pages/RegisterStep2';
import RegisterStep3 from './pages/RegisterStep3';
import VerifyEmail from './pages/VerifyEmail';
import Profile from './pages/Profile';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Orders from './pages/Orders';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Settings from './pages/Settings';
import Messages from './pages/Messages';
import AlertsPage from './pages/alerts/AlertsPage';
import SellerProducts from './pages/seller/Products';
import SellerDashboard from './pages/seller/Dashboard';
import SellerProductDetail from './pages/seller/SellerProductDetail';
import AddProduct from './pages/seller/AddProduct';
import EditProduct from './pages/seller/EditProduct';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AdminLayout from './pages/admin/AdminLayout';
import ProfessionalSellers from './pages/admin/ProfessionalSellers';
import SellerVerification from './pages/admin/SellerVerification';
import AdminManagement from './pages/admin/AdminManagement';
import AdminChat from './pages/AdminChat';
import NotFound from './pages/NotFound';
import SplashScreen from './components/ui/SplashScreen';
import TermsOfService from './pages/TermsOfService';
import PrivacyPolicy from './pages/PrivacyPolicy';
import CookiePolicy from './pages/CookiePolicy';
import Disclaimer from './pages/Disclaimer';
import AboutUs from './pages/AboutUs';
import FAQ from './pages/FAQ';
import ContactUs from './pages/ContactUs';

// Protected route component
const ProtectedRoute = ({ children, requiredRole }) => {
  return children;
};

// Component to conditionally render ChatWindow for all users except admins
const UserChatComponent = () => {
  const { userRole } = useAuth();
  
  // Don't show chat for admin users
  if (userRole === 'admin') {
    return null;
  }
  
  return <ChatWindow />;
};

// Main App Wrapper with Loading and Splash Screen
// Component to handle mobile navigation with auth context
const MobileNavigationWrapper = () => {
  const { isMobile } = useEnhancedDeviceDetection();
  const { userRole } = useAuth();
  
  // Render with CSS-based visibility control to avoid blocking initial render
  // The CSS will hide this on desktop screens
  return (
    <div className={isMobile ? 'd-block' : 'd-none d-md-none'}>
      {userRole === 'seller' && <MobileNavigationSeller />}
      {(!userRole || userRole === 'buyer') && <MobileNavigationBuyer />}
    </div>
  );
};

const AppWrapper = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(false);
  const location = useLocation();

  // Handle first visit and loading states
  useEffect(() => {
    const isHomePage = location.pathname === '/';
    
    // Set loading to true when route changes
    setIsLoading(true);
    
    if (!localStorage.getItem('hasVisited') && isHomePage) {
      setShowSplash(true);
      const timer = setTimeout(() => {
        setShowSplash(false);
        localStorage.setItem('hasVisited', 'true');
        setIsLoading(false);
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  // Show splash screen on first visit to home page
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }
  
  // Show page loader when loading
  if (isLoading) {
    return <PageLoader isLoading={true} />;
  }

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <MessageProvider>
            <ReviewProvider>
              <SettingsProvider>
                <ChatProvider>
                  <div className="app">
                    <div>
                      <Routes>
                        {/* Public routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/register" element={<Navigate to="/register-step-1" replace />} />
                        <Route path="/register-step-1" element={<RegisterStep1 />} />
                        <Route path="/register-step-2" element={<RegisterStep2 />} />
                        <Route path="/register-step-3" element={<RegisterStep3 />} />
                        <Route path="/verify-email" element={<VerifyEmail />} />
                        <Route path="/" element={<Home />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/products/:id" element={<ProductDetail />} />
                        
                        {/* Legal and info pages */}
                        <Route path="/terms" element={<TermsOfService />} />
                        <Route path="/privacy" element={<PrivacyPolicy />} />
                        <Route path="/cookies" element={<CookiePolicy />} />
                        <Route path="/disclaimer" element={<Disclaimer />} />
                        <Route path="/about" element={<AboutUs />} />
                        <Route path="/faq" element={<FAQ />} />
                        <Route path="/contact" element={<ContactUs />} />
                        
                        {/* Protected Routes */}
                        <Route path="/profile" element={
                          <ProtectedRoute>
                            <Profile />
                          </ProtectedRoute>
                        } />
                        <Route path="/cart" element={
                          <ProtectedRoute>
                            <Cart />
                          </ProtectedRoute>
                        } />
                        <Route path="/alerts" element={
                          <ProtectedRoute>
                            <AlertsPage />
                          </ProtectedRoute>
                        } />
                        <Route path="/wishlist" element={
                          <ProtectedRoute>
                            <Wishlist />
                          </ProtectedRoute>
                        } />
                        <Route path="/orders" element={
                          <ProtectedRoute requiredRole="buyer">
                            <Orders />
                          </ProtectedRoute>
                        } />
                        <Route path="/checkout" element={
                          <ProtectedRoute>
                            <Checkout />
                          </ProtectedRoute>
                        } />
                        <Route path="/order-confirmation/:orderId" element={
                          <ProtectedRoute>
                            <OrderConfirmation />
                          </ProtectedRoute>
                        } />
                        
                        {/* Seller Routes */}
                        <Route path="/seller/dashboard" element={
                          <ProtectedRoute requiredRole="seller">
                            <SellerDashboard />
                          </ProtectedRoute>
                        } />
                        <Route path="/seller/products" element={
                          <ProtectedRoute requiredRole="seller">
                            <SellerProducts />
                          </ProtectedRoute>
                        } />
                        <Route path="/seller/products/add" element={
                          <ProtectedRoute requiredRole="seller">
                            <AddProduct />
                          </ProtectedRoute>
                        } />
                        <Route path="/seller/products/edit/:id" element={
                          <ProtectedRoute requiredRole="seller">
                            <EditProduct />
                          </ProtectedRoute>
                        } />
                        <Route path="/seller/products/:id" element={
                          <ProtectedRoute requiredRole="seller">
                            <SellerProductDetail />
                          </ProtectedRoute>
                        } />
                        <Route path="/seller/orders" element={
                          <ProtectedRoute requiredRole="seller">
                            <Orders sellerView={true} />
                          </ProtectedRoute>
                        } />
                        
                        {/* Messages */}
                        <Route path="/messages" element={
                          <ProtectedRoute>
                            <Messages />
                          </ProtectedRoute>
                        } />
                        <Route path="/messages/:conversationId" element={
                          <ProtectedRoute>
                            <Messages />
                          </ProtectedRoute>
                        } />
                        
                        {/* Settings */}
                        <Route path="/settings" element={
                          <ProtectedRoute>
                            <Settings />
                          </ProtectedRoute>
                        } />
                        
                        {/* Admin Routes */}
                        <Route path="/admin" element={
                          <ProtectedRoute requiredRole="admin">
                            <AdminLayout />
                          </ProtectedRoute>
                        }>
                          <Route index element={<AdminDashboard />} />
                          <Route path="users" element={<AdminUsers />} />
                          <Route path="products" element={<AdminProducts />} />
                          <Route path="orders" element={<AdminOrders />} />
                          <Route path="sellers" element={<ProfessionalSellers />} />
                          <Route path="seller-verification" element={<SellerVerification />} />
                          <Route path="admin-management" element={<AdminManagement />} />
                          <Route path="chat" element={<AdminChat />} />
                        </Route>
                        
                        {/* 404 Route */}
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                      
                      {/* Global Components */}
                      <UserChatComponent />
                      <ToastContainer
                        position="top-right"
                        autoClose={5000}
                        hideProgressBar={false}
                        newestOnTop={false}
                        closeOnClick
                        rtl={false}
                        pauseOnFocusLoss
                        draggable
                        pauseOnHover
                        theme="colored"
                        style={{ marginTop: '60px' }} // Add some top margin to avoid overlap with header
                        toastStyle={{ 
                          fontSize: '14px',
                          padding: '12px 16px',
                          borderRadius: '8px',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                        }}
                      />
                      <Notification />
                      <MobileNavigationWrapper />
                    </div>
                  </div>
                  <ChatButton />
                </ChatProvider>
              </SettingsProvider>
            </ReviewProvider>
          </MessageProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
};

// Main App Component
export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <MessageProvider>
          <ReviewProvider>
            <ChatProvider>
              <CartProvider>
                <WishlistProvider>
                  <MobileMenuProvider>
                    <AppWrapper />
                  </MobileMenuProvider>
                </WishlistProvider>
              </CartProvider>
            </ChatProvider>
          </ReviewProvider>
        </MessageProvider>
      </SettingsProvider>
    </AuthProvider>
  );
  return <AppWrapper />;
}
