import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaShoppingCart, 
  FaStore, 
  FaChartLine, 
  FaBox, 
  FaEye, 
  FaEdit, 
  FaMoneyBillWave,
  FaUsers,
  FaCalendarAlt
} from 'react-icons/fa';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { getSellerProducts } from '../../services/productService';
import './Dashboard.css';

const SellerDashboard = () => {
  const { currentUser } = useAuth();
  
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    totalOrders: 0,
    totalSales: 0,
    pendingOrders: 0
  });
  
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      
      try {
        // Fetch seller's products
        const productsResponse = await getSellerProducts();
        const allProducts = productsResponse.results || [];
        
        // Filter for current seller's products
        const sellerProducts = allProducts.filter(
          product => product.seller && String(product.seller.id) === String(currentUser.id)
        );
        
        // Calculate product stats
        const activeProducts = sellerProducts.filter(p => p.status === 'active');
        
        // Set recent products (latest 5)
        const sortedProducts = [...sellerProducts].sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        setRecentProducts(sortedProducts.slice(0, 5));
        
        // Fetch orders
        const ordersResponse = await api.get('/orders/');
        const allOrders = ordersResponse.data.results || [];
        
        // Filter for orders containing seller's products
        // This is a simplified approach - in a real app, you'd have a proper API endpoint
        const sellerOrders = allOrders.filter(order => 
          order.items && order.items.some(item => 
            sellerProducts.some(product => product.id === item.product)
          )
        );
        
        // Calculate order stats
        const pendingOrders = sellerOrders.filter(o => 
          o.status === 'pending' || o.status === 'processing'
        );
        
        const totalSales = sellerOrders.reduce((sum, order) => {
          // Sum only items belonging to this seller
          const sellerItems = order.items.filter(item => 
            sellerProducts.some(product => product.id === item.product)
          );
          
          return sum + sellerItems.reduce((itemSum, item) => 
            itemSum + (parseFloat(item.price) * item.quantity), 0
          );
        }, 0);
        
        // Set recent orders (latest 5)
        const sortedOrders = [...sellerOrders].sort((a, b) => 
          new Date(b.created_at) - new Date(a.created_at)
        );
        setRecentOrders(sortedOrders.slice(0, 5));
        
        // Update stats
        setStats({
          totalProducts: sellerProducts.length,
          activeProducts: activeProducts.length,
          totalOrders: sellerOrders.length,
          totalSales: totalSales,
          pendingOrders: pendingOrders.length
        });
        
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, [currentUser?.id]);
  
  if (loading) {
    return (
      <Layout>
        <div className="text-center py-5">
          <Spinner animation="border" />
          <p className="mt-3">Loading dashboard data...</p>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <Container className="py-4">
        <h2 className="mb-4">Seller Dashboard</h2>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        {/* Stats Cards */}
        <Row className="mb-4">
          <Col md={4} className="mb-3">
            <Card className="dashboard-stat-card h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-primary text-white">
                  <FaStore />
                </div>
                <div className="ms-3">
                  <h6 className="stat-label">Products</h6>
                  <h3 className="stat-value">{stats.totalProducts}</h3>
                  <p className="stat-detail mb-0">{stats.activeProducts} active</p>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/seller/products" className="text-decoration-none">
                  View all products
                </Link>
              </Card.Footer>
            </Card>
          </Col>
          
          <Col md={4} className="mb-3">
            <Card className="dashboard-stat-card h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-success text-white">
                  <FaShoppingCart />
                </div>
                <div className="ms-3">
                  <h6 className="stat-label">Orders</h6>
                  <h3 className="stat-value">{stats.totalOrders}</h3>
                  <p className="stat-detail mb-0">{stats.pendingOrders} pending</p>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/seller/orders" className="text-decoration-none">
                  View all orders
                </Link>
              </Card.Footer>
            </Card>
          </Col>
          
          <Col md={4} className="mb-3">
            <Card className="dashboard-stat-card h-100">
              <Card.Body className="d-flex align-items-center">
                <div className="stat-icon bg-info text-white">
                  <FaMoneyBillWave />
                </div>
                <div className="ms-3">
                  <h6 className="stat-label">Total Sales</h6>
                  <h3 className="stat-value">GH₵ {stats.totalSales.toFixed(2)}</h3>
                  <p className="stat-detail mb-0">All time</p>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/seller/orders" className="text-decoration-none">
                  View sales details
                </Link>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
        
        {/* Recent Products */}
        <Row className="mb-4">
          <Col lg={6} className="mb-4">
            <Card className="h-100">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Recent Products</h5>
                <Button as={Link} to="/seller/add-product" variant="primary" size="sm">
                  Add Product
                </Button>
              </Card.Header>
              <Card.Body className="p-0">
                {recentProducts.length > 0 ? (
                  <Table responsive hover className="mb-0">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentProducts.map(product => (
                        <tr key={product.id}>
                          <td>{product.name}</td>
                          <td>GH₵ {parseFloat(product.price).toFixed(2)}</td>
                          <td>
                            <Badge bg={product.status === 'active' ? 'success' : 'secondary'}>
                              {product.status}
                            </Badge>
                          </td>
                          <td>
                            <Link to={`/seller/products/${product.id}`} className="btn btn-sm btn-outline-primary me-2">
                              <FaEye />
                            </Link>
                            <Link to={`/seller/edit-product/${product.id}`} className="btn btn-sm btn-outline-secondary">
                              <FaEdit />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <div className="text-center p-4">
                    <p>No products found.</p>
                    <Button as={Link} to="/seller/add-product" variant="primary">
                      Add Your First Product
                    </Button>
                  </div>
                )}
              </Card.Body>
              {recentProducts.length > 0 && (
                <Card.Footer className="bg-white">
                  <Link to="/seller/products" className="text-decoration-none">
                    View all products
                  </Link>
                </Card.Footer>
              )}
            </Card>
          </Col>
          
          {/* Recent Orders */}
          <Col lg={6} className="mb-4">
            <Card className="h-100">
              <Card.Header>
                <h5 className="mb-0">Recent Orders</h5>
              </Card.Header>
              <Card.Body className="p-0">
                {recentOrders.length > 0 ? (
                  <Table responsive hover className="mb-0">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Buyer</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map(order => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>{order.buyer?.name || 'Unknown'}</td>
                          <td>GH₵ {parseFloat(order.total).toFixed(2)}</td>
                          <td>
                            <Badge bg={
                              order.status === 'completed' ? 'success' :
                              order.status === 'processing' ? 'info' :
                              order.status === 'cancelled' ? 'danger' :
                              'warning'
                            }>
                              {order.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <div className="text-center p-4">
                    <p>No orders found.</p>
                  </div>
                )}
              </Card.Body>
              {recentOrders.length > 0 && (
                <Card.Footer className="bg-white">
                  <Link to="/seller/orders" className="text-decoration-none">
                    View all orders
                  </Link>
                </Card.Footer>
              )}
            </Card>
          </Col>
        </Row>
      </Container>
    </Layout>
  );
};

export default SellerDashboard; 