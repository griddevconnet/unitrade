import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Alert, Card } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaPaperPlane } from 'react-icons/fa';
import './LegalPages.css';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic validation
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setError('All fields are required');
      return;
    }
    // Here you would typically send the form data to your backend
    console.log('Form submitted:', formData);
    setSubmitted(true);
    setError('');
  };

  return (
    <Layout>
      <Container className="legal-page">
      <Row className="justify-content-center">
        <Col lg={10}>
          <h1 className="page-title text-center mb-5">Contact Us</h1>
          
          <Row className="g-4">
            <Col md={5}>
              <div className="contact-info">
                <h3 className="section-title mb-4">Get in Touch</h3>
                <p>Have questions or feedback? We'd love to hear from you!</p>
                
                <div className="contact-method mt-4">
                  <div className="d-flex align-items-start mb-3">
                    <div className="contact-icon me-3">
                      <FaEnvelope size={20} />
                    </div>
                    <div>
                      <h5>Email Us</h5>
                      <p className="mb-0">support@unitradegh.com</p>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-start mb-3">
                    <div className="contact-icon me-3">
                      <FaPhone size={20} />
                    </div>
                    <div>
                      <h5>Call Us</h5>
                      <p className="mb-0"><a href="tel:+233509459009">+233 50 945 9009</a></p>
                      <p className="small text-muted">Monday - Friday, 8am - 5pm GMT</p>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-start">
                    <div className="contact-icon me-3">
                      <FaMapMarkerAlt size={20} />
                    </div>
                    <div>
                      <h5>Visit Us</h5>
                      <p className="mb-0">University of Energy and Natural Resources</p>
                      <p className="mb-0">Sunyani, Ghana</p>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col md={7}>
              <Card className="contact-form-card">
                <Card.Body>
                  <h3 className="section-title mb-4">Send us a Message</h3>
                  
                  {error && <Alert variant="danger">{error}</Alert>}
                  {submitted ? (
                    <Alert variant="success">
                      Thank you for your message! We'll get back to you soon.
                    </Alert>
                  ) : (
                    <Form onSubmit={handleSubmit}>
                      <Row>
                        <Col md={6} className="mb-3">
                          <Form.Group controlId="formName">
                            <Form.Label>Your Name *</Form.Label>
                            <Form.Control
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              placeholder="Enter your name"
                              required
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6} className="mb-3">
                          <Form.Group controlId="formEmail">
                            <Form.Label>Email Address *</Form.Label>
                            <Form.Control
                              type="email"
                              name="email"
                              value={formData.email}
                              onChange={handleChange}
                              placeholder="Enter your email"
                              required
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                      
                      <Form.Group className="mb-3" controlId="formSubject">
                        <Form.Label>Subject *</Form.Label>
                        <Form.Control
                          type="text"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          placeholder="What's this about?"
                          required
                        />
                      </Form.Group>
                      
                      <Form.Group className="mb-4" controlId="formMessage">
                        <Form.Label>Your Message *</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={5}
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="How can we help you?"
                          required
                        />
                      </Form.Group>
                      
                      <div className="d-grid">
                        <Button variant="primary" type="submit">
                          <FaPaperPlane className="me-2" />
                          Send Message
                        </Button>
                      </div>
                    </Form>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Col>
        </Row>
      </Container>
    </Layout>
  );
};

export default ContactUs;
