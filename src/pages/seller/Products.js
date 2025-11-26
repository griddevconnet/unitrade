import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, Dropdown, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEllipsisV } from 'react-icons/fa';
import SearchBar from '../../components/common/SearchBar';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api'; // Import mock API service
import './Products.css'; // New CSS file for styling

// Helper function to handle image errors
const handleImageError = (e) => {
  // Replace with picsum photos when image fails to load
  const productName = e.target.alt || 'product';
  const encodedName = encodeURIComponent(productName.replace(/\s+/g, '+'));
  e.target.src = `https://picsum.photos/seed/${encodedName}/400/300`;
};

const SellerProducts = () => {
  const { currentUser } = useAuth();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortKey, setSortKey] = useState('dateAdded_desc');
  
  useEffect(() => {
    setLoading(true);
    const fetchProducts = async () => {
      try {
        let url = '/products/';
        if (searchTerm) {
          url += `?search=${encodeURIComponent(searchTerm)}`;
        }
        const response = await api.get(url);
        const apiProducts = response.data;
        console.log('API products:', apiProducts);
        console.log('Current user ID:', currentUser?.id);
        if (apiProducts.length > 0) {
          console.log('Types:', typeof apiProducts[0]?.seller, typeof currentUser?.id);
        }
        // Filter products by current seller ID (coerce both to string)
        // Use the 'results' array from the API response
        const productsArray = Array.isArray(apiProducts.results) ? apiProducts.results : [];
        const sellerProducts = currentUser?.id 
          ? productsArray.filter(p => String(p.seller?.id) === String(currentUser.id))
          : productsArray;
        setProducts(sellerProducts);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [currentUser?.id, searchTerm]);
  
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setSuccess('');
    setError('');
    setLoading(true);

    try {
      await api.delete(`/products/${productId}/`);
      setProducts(prev => prev.filter(p => p.id !== productId));
      setSuccess('Product deleted successfully.');
    } catch (err) {
      console.error('Error deleting product:', err);
      setError('Failed to delete product.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleToggleStatus = async (productId) => {
    setSuccess('');
    setError('');
    setLoading(true);
    
    const product = products.find(p => p.id === productId);
    if (!product) {
      setError('Product not found');
      setLoading(false);
      return;
    }

    const newStatus = product.status === 'active' ? 'hidden' : 'active';

    try {
      await api.patch(`/products/${productId}/`, { status: newStatus });
      setProducts(prev => prev.map(p => (
        p.id === productId ? { ...p, status: newStatus } : p
      )));
      setSuccess(`Product status changed to ${newStatus}.`);
    } catch (err) {
      console.error('Error updating product status:', err);
      setError('Failed to update product status.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'sold':
        return 'secondary';
      case 'hidden':
        return 'warning';
      case 'suspended':
        return 'danger';
      default:
        return 'light';
    }
  };

  // Remove the in-memory search filter from filteredAndSortedProducts (searchTerm is now handled by backend)
  const filteredAndSortedProducts = React.useMemo(() => {
    let result = [...products];

    if (categoryFilter) {
      result = result.filter(p => p.category === categoryFilter);
    }
    if (statusFilter) {
      result = result.filter(p => p.status === statusFilter);
    }

    const [key, direction] = sortKey.split('_');
    result.sort((a, b) => {
      let valA = a[key];
      let valB = b[key];

      if (key === 'price' || key === 'stock' || key === 'sales') {
        valA = Number(valA);
        valB = Number(valB);
      }

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [products, categoryFilter, statusFilter, sortKey]);

  const handleSearch = (searchTerm = '') => {
    setSearchTerm(searchTerm);
    // The actual search is handled by the useEffect hook
  };

  return (
    <Layout>
      <Container className="py-5">
        <Row className="align-items-center mb-4">
          <Col>
            <h2 className="mb-0">My Products</h2>
          </Col>
          <Col className="text-end">
            <Button as={Link} to="/seller/add-product">
              <FaPlus className="me-2" /> Add New Product
            </Button>
          </Col>
        </Row>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Card className="shadow-sm mb-4">
          <Card.Body>
            <div className="mb-4">
              <SearchBar 
                placeholder="Search your products..."
                value={searchTerm}
                onChange={setSearchTerm}
                onSubmit={handleSearch}
                className="w-100"
              />
            </div>
            <Row className="g-3">
              <Col md={2}>
                <Form.Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="">All Categories</option>
                  {[...new Set(products.map(p => p.category))].map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </Form.Select>
              </Col>
              <Col md={2}>
                <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="">All Statuses</option>
                  <option value="available">Available</option>
                  <option value="sold out">Sold Out</option>
                  <option value="hidden">Hidden</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
                  <option value="dateAdded_desc">Sort by: Newest</option>
                  <option value="dateAdded_asc">Sort by: Oldest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="sales_desc">Top Selling</option>
                </Form.Select>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {loading ? (
          <div className="text-center py-5"><Spinner animation="border" /></div>
        ) : (
          <div className="product-grid">
            {filteredAndSortedProducts.map(product => (
              <Card key={product.id} className="product-card-seller shadow-sm">
                <Card.Img 
                  variant="top" 
                  src={product.images && product.images.length > 0 ? product.images[0].image : `https://placehold.co/400x300?text=No+Image`} 
                  alt={product.name} 
                  onError={handleImageError}
                />
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start">
                    <Card.Title className="mb-1 h6">{product.name}</Card.Title>
                    <Badge bg={getStatusBadge(product.status)}>{product.status}</Badge>
                  </div>
                  <Card.Text className="text-muted small">{product.category} · {product.condition}</Card.Text>
                  <h5 className="mb-2">GH₵ {Number(product.price).toFixed(2)}</h5>
                  <div className="d-flex justify-content-between text-muted small">
                    <span>Stock: {product.stock}</span>
                    <span>Sales: {product.sales}</span>
                  </div>
                </Card.Body>
                <Card.Footer className="bg-white border-top-0">
                   <div className="d-flex justify-content-between align-items-center">
                                        <Button as={Link} to={`/seller/products/${product.id}`} variant="outline-secondary" size="sm">
                      <FaEye className="me-1" /> View
                    </Button>
                    <Dropdown align="end">
                      <Dropdown.Toggle as={Button} variant="link" size="sm" className="p-0 text-secondary">
                        <FaEllipsisV />
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item as={Link} to={`/seller/edit-product/${product.id}`}><FaEdit className="me-2"/> Edit</Dropdown.Item>
                        <Dropdown.Item onClick={() => handleToggleStatus(product.id)}>
                          {product.status === 'active' ? 'Hide' : 'Show'}
                        </Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item onClick={() => handleDeleteProduct(product.id)} className="text-danger"><FaTrash className="me-2"/> Delete</Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </div>
                </Card.Footer>
              </Card>
            ))}
          </div>
        )}
      </Container>
    </Layout>
  );
};

export default SellerProducts;
