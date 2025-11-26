import React, { useState, useEffect } from 'react';
import { Container, Badge, Spinner, Alert, Image } from 'react-bootstrap';
import { FaClock, FaTruck, FaCheck, FaTimes, FaTag, FaShoppingCart } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { getOrders } from '../services/orderService';
import Layout from '../components/layout/Layout';
import './Orders.css';
import { useAuth } from '../contexts/AuthContext';
import { getOrders } from '../services/orderService';
import Layout from '../components/layout/Layout';
import './Orders.css';

const getStatusIcon = (status) => {
  switch (status.toLowerCase()) {
    case 'delivered':
      return <FaCheck className="status-icon text-success" />;
    case 'shipped':
      return <FaTruck className="status-icon text-info" />;
    case 'processing':
      return <FaClock className="status-icon text-warning" />;
    case 'cancelled':
      return <FaTimes className="status-icon text-danger" />;
    default:
      return <FaTag className="status-icon text-secondary" />;
  }
};

const getStatusBadge = (status) => {
  switch (status.toLowerCase()) {
    case 'delivered':
      return 'success';
    case 'shipped':
      return 'info';
    case 'processing':
      return 'warning';
    case 'cancelled':
      return 'danger';
    default:
      return 'secondary';
  }
};

const BuyerOrders = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Get orders for the current user
        const fetchedOrders = await getOrders(currentUser.uid);
        setOrders(fetchedOrders);
      } catch (err) {
        setError('Failed to fetch your orders. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      fetchOrders();
    }
  }, [currentUser]);

  if (loading) {
    return (
      <Layout>
        <Container className="text-center py-5">
          <Spinner animation="border" />
        </Container>
      </Layout>
    );
  }

  if (!currentUser) {
    return (
      <Layout>
        <Container className="py-5">
          <Alert variant="warning">
            Please log in to view your orders.
          </Alert>
        </Container>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="orders-container">
        <div className="orders-header">
          <h2>Your Orders</h2>
          <p>Track your past and current orders</p>
          {error && <Alert variant="warning">{error}</Alert>}
        </div>
        
        {loading ? (
          <div className="loading-orders">
            <Spinner animation="border" />
          </div>
        ) : orders.length > 0 ? (
          orders.map(order => (
            <div className="order-card" key={order.id}>
              <div className="order-header">
                <div>
                  <h5>Order #{order.id}</h5>
                  <div className="d-flex align-items-center">
                    <small className="text-muted">{new Date(order.date).toLocaleDateString()}</small>
                    <span className="ms-2 text-muted">•</span>
                    <small className="text-muted">{order.items.length} items</small>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  {getStatusIcon(order.status)}
                  <span className={`order-status-badge ${getStatusBadge(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>
              <div className="order-items">
                {order.items.map(item => (
                  <div className="order-item" key={item.id}>
                    <Image src={item.image} rounded className="order-item-image" />
                    <div className="order-item-content">
                      <h6>{item.name}</h6>
                      <div className="text-muted">Qty: {item.quantity}</div>
                      <div className="text-muted">Seller: {item.sellerName}</div>
                      <div className="d-flex align-items-center text-muted">
                        <FaTag className="category-icon text-primary" />
                        {item.category}
                      </div>
                    </div>
                    <div className="order-item-price">
                      <div className="d-flex align-items-center">
                        <FaShoppingCart className="price-icon text-success" />
                        <span className="currency">GH₵</span>
                        <span className="price">{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="order-total">
                <div className="d-flex align-items-center">
                  <FaShoppingCart className="price-icon text-success" />
                  <strong>
                    <span className="currency">GH₵</span>
                    <span className="price">{order.total.toFixed(2)}</span>
                  </strong>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-orders">
            <h3>No Orders Yet</h3>
            <p>Your order history will appear here once you make a purchase.</p>
            <a href="/products" className="text-primary">Start Shopping Now</a>
          </div>
        )}
        ) : (
          <Card>
            <Card.Body>
              <p className="text-muted">You haven't placed any orders yet.</p>
              <p className="mb-0">
                <a href="/products" className="text-primary">Browse products</a> and start shopping!
              </p>
            </Card.Body>
          </Card>
        )}
      </div>
    </Layout>
        ) : (
          <Card>
            <Card.Body>
              <p className="text-muted">You haven't placed any orders yet.</p>
              <p className="mb-0">
                <a href="/products" className="text-primary">Browse products</a> and start shopping!
              </p>
            </Card.Body>
          </Card>
        )}
      </Container>
    </Layout>
  );
};

export default BuyerOrders;
