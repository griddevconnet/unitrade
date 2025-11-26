import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaUsers, FaShoppingCart, FaStore, FaExclamationTriangle, FaChartLine, FaUserCheck, FaUserSlash, FaBox, FaBoxOpen, FaBook, FaLaptop, FaPencilAlt, FaEye, FaTrash } from 'react-icons/fa';

import { useAuth } from '../../contexts/AuthContext';

// Mock statistics data
const MOCK_STATS = {
  totalUsers: 156,
  totalProducts: 342,
  totalOrders: 89,
  pendingOrders: 12,
  newUsersToday: 8,
  newProductsToday: 15,
  totalSales: 4250.75,
  reportedItems: 3
};

// Mock recent users
const MOCK_RECENT_USERS = [
  { id: '1', name: 'John Doe', email: 'john.doe@example.com', role: 'buyer', department: 'Computer Science', dateJoined: '2025-05-30T10:30:00Z' },
  { id: '2', name: 'Jane Smith', email: 'jane.smith@example.com', role: 'seller', department: 'Engineering', dateJoined: '2025-05-29T14:15:00Z' },
  { id: '3', name: 'Robert Johnson', email: 'robert.johnson@example.com', role: 'buyer', department: 'Mathematics', dateJoined: '2025-05-28T09:45:00Z' },
  { id: '4', name: 'Emily Davis', email: 'emily.davis@example.com', role: 'seller', department: 'Physics', dateJoined: '2025-05-27T16:20:00Z' },
  { id: '5', name: 'Michael Wilson', email: 'michael.wilson@example.com', role: 'buyer', department: 'Chemistry', dateJoined: '2025-05-26T11:10:00Z' }
];

// Mock recent products
const MOCK_RECENT_PRODUCTS = [
  { id: '1', name: 'Textbook - Introduction to Computer Science', seller: 'John Doe', price: 50.00, category: 'Textbooks', dateAdded: '2025-05-30T10:30:00Z', status: 'available' },
  { id: '2', name: 'Scientific Calculator', seller: 'Jane Smith', price: 25.00, category: 'Electronics', dateAdded: '2025-05-29T14:15:00Z', status: 'available' },
  { id: '3', name: 'Engineering Drawing Tools', seller: 'Robert Johnson', price: 35.00, category: 'Stationery', dateAdded: '2025-05-28T09:45:00Z', status: 'available' },
  { id: '4', name: 'Chemistry Lab Manual', seller: 'Emily Davis', price: 20.00, category: 'Textbooks', dateAdded: '2025-05-27T16:20:00Z', status: 'available' },
  { id: '5', name: 'USB Flash Drive 32GB', seller: 'Michael Wilson', price: 15.00, category: 'Electronics', dateAdded: '2025-05-26T11:10:00Z', status: 'sold out' }
];

// Mock recent orders
const MOCK_RECENT_ORDERS = [
  { id: '1', buyer: 'John Doe', items: 2, total: 75.00, date: '2025-05-30T10:30:00Z', status: 'completed' },
  { id: '2', buyer: 'Jane Smith', items: 1, total: 25.00, date: '2025-05-29T14:15:00Z', status: 'processing' },
  { id: '3', buyer: 'Robert Johnson', items: 3, total: 90.00, date: '2025-05-28T09:45:00Z', status: 'pending' },
  { id: '4', buyer: 'Emily Davis', items: 1, total: 20.00, date: '2025-05-27T16:20:00Z', status: 'completed' },
  { id: '5', buyer: 'Michael Wilson', items: 2, total: 40.00, date: '2025-05-26T11:10:00Z', status: 'cancelled' }
];

const AdminDashboard = () => {
  const { currentUser } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Fetch dashboard data
  useEffect(() => {
    setLoading(true);
    
    // In a real app, these would be API calls
    setTimeout(() => {
      try {
        setStats(MOCK_STATS);
        setRecentUsers(MOCK_RECENT_USERS);
        setRecentProducts(MOCK_RECENT_PRODUCTS);
        setRecentOrders(MOCK_RECENT_ORDERS);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }, 1000);
  }, []);
  
  if (loading) {
    return (
      <div className="w-100 d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
        <h3>Loading dashboard...</h3>
      </div>
    );
  }
  
  return (
      <div className="admin-dashboard-page">
        <Container fluid className="py-4">
        <h2 className="mb-4">Admin Dashboard</h2>
        
        {/* Stats Cards */}
        <Row className="mb-4">
          <Col md={6} lg={3} className="mb-4">
            <Card className="shadow-sm h-100 border-left-primary">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-xs text-uppercase text-primary mb-1">
                      Total Users
                    </div>
                    <div className="h4 mb-0 font-weight-bold">{stats.totalUsers}</div>
                    <div className="text-muted small mt-2">
                      <span className="text-success">+{stats.newUsersToday}</span> new today
                    </div>
                  </div>
                  <div className="text-primary">
                    <FaUsers size={30} />
                  </div>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/admin/users" className="text-primary text-decoration-none small">
                  View Details &rarr;
                </Link>
              </Card.Footer>
            </Card>
          </Col>
          
          <Col md={6} lg={3} className="mb-4">
            <Card className="shadow-sm h-100 border-left-success">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-xs text-uppercase text-success mb-1">
                      Total Products
                    </div>
                    <div className="h4 mb-0 font-weight-bold">{stats.totalProducts}</div>
                    <div className="text-muted small mt-2">
                      <span className="text-success">+{stats.newProductsToday}</span> new today
                    </div>
                  </div>
                  <div className="text-success">
                    <FaStore size={30} />
                  </div>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/admin/products" className="text-success text-decoration-none small">
                  View Details &rarr;
                </Link>
              </Card.Footer>
            </Card>
          </Col>
          
          <Col md={6} lg={3} className="mb-4">
            <Card className="shadow-sm h-100 border-left-info">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-xs text-uppercase text-info mb-1">
                      Total Orders
                    </div>
                    <div className="h4 mb-0 font-weight-bold">{stats.totalOrders}</div>
                    <div className="text-muted small mt-2">
                      <span className="text-warning">{stats.pendingOrders}</span> pending
                    </div>
                  </div>
                  <div className="text-info">
                    <FaShoppingCart size={30} />
                  </div>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/admin/orders" className="text-info text-decoration-none small">
                  View Details &rarr;
                </Link>
              </Card.Footer>
            </Card>
          </Col>
          
          <Col md={6} lg={3} className="mb-4">
            <Card className="shadow-sm h-100 border-left-warning">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-xs text-uppercase text-warning mb-1">
                      Total Sales
                    </div>
                    <div className="h4 mb-0 font-weight-bold">GH₵ {stats.totalSales.toFixed(2)}</div>
                    <div className="text-muted small mt-2">
                      <span className="text-danger">{stats.reportedItems}</span> reported items
                    </div>
                  </div>
                  <div className="text-warning">
                    <FaChartLine size={30} />
                  </div>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/admin/reports" className="text-warning text-decoration-none small">
                  View Reports &rarr;
                </Link>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
        
        <Row>
          {/* Recent Users */}
          <Col lg={6} className="mb-4">
            <Card className="shadow-sm h-100">
              <Card.Header className="bg-white py-3">
                <h5 className="mb-0">Recent Users</h5>
              </Card.Header>
              <Card.Body>
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Department</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUsers.map(user => (
                        <tr key={user.id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="avatar-circle me-2">
                                {user.name.charAt(0)}
                              </div>
                              <div>
                                <div className="fw-bold">{user.name}</div>
                                <small className="text-muted">{user.email}</small>
                              </div>
                            </div>
                          </td>
                          <td>{user.department}</td>
                          <td>
                            <Badge 
                              bg={user.role === 'buyer' ? 'primary' : user.role === 'seller' ? 'success' : 'danger'}
                            >
                              {user.role}
                            </Badge>
                          </td>
                          <td>{new Date(user.dateJoined).toLocaleDateString()}</td>
                          <td>
                            <div className="d-flex">
                              <Button 
                                as={Link}
                                to={`/admin/users/${user.id}`}
                                variant="outline-primary"
                                size="sm"
                                className="me-2"
                              >
                                <FaUserCheck />
                              </Button>
                              <Button 
                                variant="outline-danger"
                                size="sm"
                              >
                                <FaUserSlash />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/admin/users" className="text-primary text-decoration-none small">
                  View All Users &rarr;
                </Link>
              </Card.Footer>
            </Card>
          </Col>
          
          {/* Recent Products */}
          <Col lg={6} className="mb-4">
            <Card className="shadow-sm h-100">
              <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
                <h5 className="mb-0"><FaStore className="me-2 text-success" /> Recent Products</h5>
                <Badge bg="success" pill>{recentProducts.length} new listings</Badge>
              </Card.Header>
              <Card.Body className="p-0">
                <div className="table-responsive">
                  <Table hover className="align-middle mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th>Product</th>
                        <th>Seller</th>
                        <th>Price</th>
                        <th>Added</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentProducts.map(product => {
                        // Calculate days since added
                        const addedDate = new Date(product.dateAdded);
                        const today = new Date();
                        const daysSince = Math.floor((today - addedDate) / (1000 * 60 * 60 * 24));
                        
                        return (
                          <tr key={product.id}>
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="product-img me-2 rounded bg-light d-flex align-items-center justify-content-center" style={{width: '40px', height: '40px', overflow: 'hidden'}}>
                                  {product.category === 'Textbooks' && <FaBook className="text-primary" />}
                                  {product.category === 'Electronics' && <FaLaptop className="text-info" />}
                                  {product.category === 'Stationery' && <FaPencilAlt className="text-warning" />}
                                  {!['Textbooks', 'Electronics', 'Stationery'].includes(product.category) && <FaBox className="text-secondary" />}
                                </div>
                                <div>
                                  <div className="fw-bold">{product.name}</div>
                                  <small className="text-muted">{product.category}</small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="seller-avatar bg-info text-white rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '28px', height: '28px' }}>
                                  {product.seller.charAt(0)}
                                </div>
                                <span>{product.seller}</span>
                              </div>
                            </td>
                            <td>
                              <span className="fw-bold text-success">GH₵ {product.price.toFixed(2)}</span>
                            </td>
                            <td>
                              <span className={daysSince <= 2 ? 'text-success' : 'text-muted'}>
                                {daysSince === 0 ? 'Today' : 
                                 daysSince === 1 ? 'Yesterday' : 
                                 `${daysSince} days ago`}
                              </span>
                            </td>
                            <td>
                              <Badge 
                                bg={
                                  product.status === 'available' ? 'success' : 
                                  product.status === 'hidden' ? 'secondary' : 
                                  'danger'
                                }
                                pill
                              >
                                {product.status}
                              </Badge>
                            </td>
                            <td>
                              <div className="d-flex">
                                <Button 
                                  as={Link}
                                  to={`/admin/products/${product.id}`}
                                  variant="outline-primary"
                                  size="sm"
                                  className="me-2"
                                  title="View product"
                                >
                                  <FaEye />
                                </Button>
                                <Button 
                                  variant="outline-danger"
                                  size="sm"
                                  title="Delete product"
                                >
                                  <FaTrash />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/admin/products" className="text-success text-decoration-none small">
                  View All Products &rarr;
                </Link>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
        
        {/* Recent Orders */}
        <Row>
          <Col lg={12} className="mb-4">
            <Card className="shadow-sm">
              <Card.Header className="bg-white py-3">
                <h5 className="mb-0">Recent Orders</h5>
              </Card.Header>
              <Card.Body>
                <div className="table-responsive">
                  <Table hover className="align-middle">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Buyer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map(order => (
                        <tr key={order.id}>
                          <td>#{order.id}</td>
                          <td>{order.buyer}</td>
                          <td>{order.items}</td>
                          <td>GH₵ {order.total.toFixed(2)}</td>
                          <td>{new Date(order.date).toLocaleDateString()}</td>
                          <td>
                            <Badge 
                              bg={
                                order.status === 'completed' ? 'success' : 
                                order.status === 'processing' ? 'primary' : 
                                order.status === 'pending' ? 'warning' : 
                                'danger'
                              }
                            >
                              {order.status}
                            </Badge>
                          </td>
                          <td>
                            <Button 
                              as={Link}
                              to={`/admin/orders/${order.id}`}
                              variant="outline-primary"
                              size="sm"
                            >
                              <FaBoxOpen />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
              <Card.Footer className="bg-white border-0">
                <Link to="/admin/orders" className="text-info text-decoration-none small">
                  View All Orders &rarr;
                </Link>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
        </Container>
      </div>
  );
};

export default AdminDashboard;
