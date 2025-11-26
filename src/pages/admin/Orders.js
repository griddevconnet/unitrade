import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Badge, Button, Form, InputGroup, Alert, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaSearch, FaEye, FaSort, FaSortUp, FaSortDown, FaFileInvoice, FaBoxOpen } from 'react-icons/fa';
import AdminLayout from './AdminLayout';

// Mock orders data
const MOCK_ORDERS = [
  {
    id: '1001',
    buyer: {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@example.com'
    },
    items: [
      { id: '1', name: 'Textbook - Introduction to Computer Science', price: 50.00, quantity: 1 },
      { id: '2', name: 'Scientific Calculator', price: 25.00, quantity: 1 }
    ],
    total: 75.00,
    status: 'completed',
    paymentMethod: 'Mobile Money',
    paymentStatus: 'paid',
    deliveryAddress: 'North Campus, Room 102',
    dateCreated: '2025-05-30T10:30:00Z',
    dateUpdated: '2025-05-30T14:45:00Z'
  },
  {
    id: '1002',
    buyer: {
      id: '2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com'
    },
    items: [
      { id: '3', name: 'Engineering Drawing Tools', price: 35.00, quantity: 1 }
    ],
    total: 35.00,
    status: 'processing',
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'pending',
    deliveryAddress: 'South Campus, Room 215',
    dateCreated: '2025-05-29T14:15:00Z',
    dateUpdated: '2025-05-29T14:15:00Z'
  },
  {
    id: '1003',
    buyer: {
      id: '3',
      name: 'Robert Johnson',
      email: 'robert.johnson@example.com'
    },
    items: [
      { id: '4', name: 'Chemistry Lab Manual', price: 20.00, quantity: 1 },
      { id: '5', name: 'USB Flash Drive 32GB', price: 15.00, quantity: 1 },
      { id: '6', name: 'Psychology Textbook', price: 45.00, quantity: 1 }
    ],
    total: 80.00,
    status: 'pending',
    paymentMethod: 'Bank Transfer',
    paymentStatus: 'paid',
    deliveryAddress: 'East Campus, Room 305',
    dateCreated: '2025-05-28T09:45:00Z',
    dateUpdated: '2025-05-28T09:45:00Z'
  },
  {
    id: '1004',
    buyer: {
      id: '4',
      name: 'Emily Davis',
      email: 'emily.davis@example.com'
    },
    items: [
      { id: '7', name: 'Desk Lamp', price: 30.00, quantity: 1 }
    ],
    total: 30.00,
    status: 'completed',
    paymentMethod: 'Mobile Money',
    paymentStatus: 'paid',
    deliveryAddress: 'West Campus, Room 410',
    dateCreated: '2025-05-27T16:20:00Z',
    dateUpdated: '2025-05-27T18:30:00Z'
  },
  {
    id: '1005',
    buyer: {
      id: '5',
      name: 'Michael Wilson',
      email: 'michael.wilson@example.com'
    },
    items: [
      { id: '1', name: 'Textbook - Introduction to Computer Science', price: 50.00, quantity: 1 },
      { id: '3', name: 'Engineering Drawing Tools', price: 35.00, quantity: 1 }
    ],
    total: 85.00,
    status: 'cancelled',
    paymentMethod: 'Bank Transfer',
    paymentStatus: 'refunded',
    deliveryAddress: 'North Campus, Room 205',
    dateCreated: '2025-05-26T11:10:00Z',
    dateUpdated: '2025-05-26T15:20:00Z'
  }
];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'dateCreated', direction: 'desc' });
  
  // Modal states
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Fetch orders data
  useEffect(() => {
    setLoading(true);
    
    // In a real app, this would be an API call
    setTimeout(() => {
      try {
        setOrders(MOCK_ORDERS);
      } catch (err) {
        setError('Failed to load orders');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 1000);
  }, []);
  
  // Handle sort
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <FaSort />;
    }
    if (sortConfig.direction === 'asc') {
      return <FaSortUp />;
    }
    return <FaSortDown />;
  };

  // Filter and sort orders
  const processedOrders = React.useMemo(() => {
    let filteredOrders = [...orders];

    // Search
    if (searchTerm) {
      filteredOrders = filteredOrders.filter(order => 
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.buyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.buyer.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter) {
      filteredOrders = filteredOrders.filter(order => order.status === statusFilter);
    }

    // Filter by payment status
    if (paymentStatusFilter) {
      filteredOrders = filteredOrders.filter(order => order.paymentStatus === paymentStatusFilter);
    }

    // Sort
    if (sortConfig.key) {
      filteredOrders.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return filteredOrders;
  }, [orders, searchTerm, statusFilter, paymentStatusFilter, sortConfig]);

  // Handle order status update
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(prevOrders => 
      prevOrders.map(order => 
        order.id === orderId ? { ...order, status: newStatus, dateUpdated: new Date().toISOString() } : order
      )
    );
    setSuccess(`Order #${orderId} status updated to ${newStatus}.`);
    setTimeout(() => setSuccess(''), 3000);
  };

  // Open order modal
  const handleOpenOrderModal = (order) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
  };
  
  return (
    <>
      <div className="admin-page-content">
      <h2 className="mb-4">Order Management</h2>
        
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Card className="mb-4">
          <Card.Body>
            <Row>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Search</Form.Label>
                  <InputGroup>
                    <Form.Control 
                      type="text"
                      placeholder="Search by ID, name, email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <InputGroup.Text><FaSearch /></InputGroup.Text>
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Order Status</Form.Label>
                  <Form.Select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Payment Status</Form.Label>
                  <Form.Select
                    value={paymentStatusFilter}
                    onChange={(e) => setPaymentStatusFilter(e.target.value)}
                  >
                    <option value="">All Payments</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <FaBoxOpen className="me-2" /> Orders List
          </Card.Header>
          <Card.Body>
            {loading ? (
              <div className="text-center">Loading orders...</div>
            ) : (
              <Table responsive hover className="align-middle">
                <thead>
                  <tr>
                    <th onClick={() => requestSort('id')}>ID {getSortIcon('id')}</th>
                    <th onClick={() => requestSort('buyer.name')}>Buyer {getSortIcon('buyer.name')}</th>
                    <th onClick={() => requestSort('total')}>Total {getSortIcon('total')}</th>
                    <th onClick={() => requestSort('status')}>Status {getSortIcon('status')}</th>
                    <th onClick={() => requestSort('paymentStatus')}>Payment {getSortIcon('paymentStatus')}</th>
                    <th onClick={() => requestSort('dateCreated')}>Date Created {getSortIcon('dateCreated')}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {processedOrders.map(order => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.buyer.name}</td>
                      <td>GH₵ {order.total.toFixed(2)}</td>
                      <td>
                        <Badge 
                          bg={{
                            pending: 'warning',
                            processing: 'primary',
                            completed: 'success',
                            cancelled: 'danger'
                          }[order.status]}
                        >
                          {order.status}
                        </Badge>
                      </td>
                      <td>
                        <Badge 
                          bg={{
                            pending: 'secondary',
                            paid: 'success',
                            refunded: 'info'
                          }[order.paymentStatus]}
                        >
                          {order.paymentStatus}
                        </Badge>
                      </td>
                      <td>{new Date(order.dateCreated).toLocaleDateString()}</td>
                      <td>
                        <Button 
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleOpenOrderModal(order)}
                        >
                          <FaEye />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>

        {/* Order Details Modal */}
        <Modal show={showOrderModal} onHide={() => setShowOrderModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Order Details #{selectedOrder?.id}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedOrder && (
              <>
                <Row className="mb-4">
                  <Col md={6}>
                    <h5>Order Information</h5>
                    <p className="mb-1"><strong>Status:</strong> 
                      <Badge 
                        bg={{
                          pending: 'warning',
                          processing: 'primary',
                          completed: 'success',
                          cancelled: 'danger'
                        }[selectedOrder.status]}
                      >
                        {selectedOrder.status}
                      </Badge>
                    </p>
                    <p className="mb-1"><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                    <p className="mb-1"><strong>Payment Status:</strong> 
                      <Badge 
                        bg={{
                          pending: 'secondary',
                          paid: 'success',
                          refunded: 'info'
                        }[selectedOrder.paymentStatus]}
                      >
                        {selectedOrder.paymentStatus}
                      </Badge>
                    </p>
                    <p className="mb-1"><strong>Date Created:</strong> {new Date(selectedOrder.dateCreated).toLocaleString()}</p>
                    <p className="mb-1"><strong>Last Updated:</strong> {new Date(selectedOrder.dateUpdated).toLocaleString()}</p>
                  </Col>
                  <Col md={6}>
                    <h5>Buyer Information</h5>
                    <p className="mb-1"><strong>Name:</strong> {selectedOrder.buyer.name}</p>
                    <p className="mb-1"><strong>Email:</strong> {selectedOrder.buyer.email}</p>
                    <p className="mb-1"><strong>Delivery Address:</strong> {selectedOrder.deliveryAddress}</p>
                    <Button 
                      as={Link}
                      to={`/admin/users/${selectedOrder.buyer.id}`}
                      variant="outline-primary"
                      size="sm"
                    >
                      View Buyer Profile
                    </Button>
                  </Col>
                </Row>
                
                <h5>Order Items</h5>
                <Table bordered hover className="mb-4">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map(item => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>GH₵ {item.price.toFixed(2)}</td>
                        <td>{item.quantity}</td>
                        <td>GH₵ {(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                    <tr className="fw-bold">
                      <td colSpan={3} className="text-end">Total:</td>
                      <td>GH₵ {selectedOrder.total.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </Table>
                
                <h5>Update Order Status</h5>
                <div className="d-flex gap-2 mb-3">
                  <Button 
                    variant="warning"
                    size="sm"
                    onClick={() => {
                      handleUpdateOrderStatus(selectedOrder.id, 'pending');
                      setShowOrderModal(false);
                    }}
                    disabled={selectedOrder.status === 'pending'}
                  >
                    Mark as Pending
                  </Button>
                  <Button 
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      handleUpdateOrderStatus(selectedOrder.id, 'processing');
                      setShowOrderModal(false);
                    }}
                    disabled={selectedOrder.status === 'processing'}
                  >
                    Mark as Processing
                  </Button>
                  <Button 
                    variant="success"
                    size="sm"
                    onClick={() => {
                      handleUpdateOrderStatus(selectedOrder.id, 'completed');
                      setShowOrderModal(false);
                    }}
                    disabled={selectedOrder.status === 'completed'}
                  >
                    Mark as Completed
                  </Button>
                  <Button 
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      handleUpdateOrderStatus(selectedOrder.id, 'cancelled');
                      setShowOrderModal(false);
                    }}
                    disabled={selectedOrder.status === 'cancelled'}
                  >
                    Mark as Cancelled
                  </Button>
                </div>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowOrderModal(false)}>
              Close
            </Button>
            <Button 
              variant="primary"
              as={Link}
              to={`/admin/orders/${selectedOrder?.id}/invoice`}
            >
              View Invoice
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
};

export default AdminOrders;