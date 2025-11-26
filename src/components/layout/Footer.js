import React from 'react';
import { Container, Row, Col, Form, Button, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaPaperPlane } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-container">
      <Container>
        <Row>
          {/* About UniTrade */}
          <Col lg={4} md={6} className="mb-4 mb-lg-0">
            <h5>About UniTrade</h5>
            <p>
              The ultimate campus marketplace designed for students. Buy, sell, and trade textbooks, electronics, and more within your university community.
            </p>
            <p><strong>Call Us:</strong> <a href="tel:+233509459009">+233 50 945 9009</a></p>
            <div className="social-icons mt-4">
              <a href="https://facebook.com/unitrade" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
              <a href="https://twitter.com/@unitrade_nexus" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
              <a href="https://instagram.com/unitrade.nexus/" target="_blank" rel="noopener noreferrer"><FaInstagram /></a>
              <a href="https://linkedin.com/in/unitrade-nexus-coders-44527a373/" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
            </div>
          </Col>

          {/* Quick Links */}
          <Col lg={2} md={6} className="mb-4 mb-lg-0">
            <h5>Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/about">About Us</Link></li>
              <li className="mb-2"><Link to="/products">Products</Link></li>
              <li className="mb-2"><Link to="/faq">FAQ</Link></li>
              <li className="mb-2"><Link to="/contact">Contact</Link></li>
            </ul>
          </Col>

          {/* Legal */}
          <Col lg={2} md={6} className="mb-4 mb-lg-0">
            <h5>Legal</h5>
            <ul className="list-unstyled">
              <li className="mb-2"><Link to="/privacy">Privacy Policy</Link></li>
              <li className="mb-2"><Link to="/terms">Terms of Service</Link></li>
              <li className="mb-2"><Link to="/disclaimer">Disclaimer</Link></li>
              <li className="mb-2"><Link to="/cookies">Cookie Policy</Link></li>
            </ul>
          </Col>

          {/* Newsletter */}
          <Col lg={4} md={6} className="mb-4 mb-lg-0">
            <h5>Stay Connected</h5>
            <p>Subscribe to our newsletter for the latest deals and updates.</p>
            <Form className="newsletter-form">
              <InputGroup>
                <Form.Control
                  type="email"
                  placeholder="Enter your email"
                  aria-label="Email for newsletter"
                />
                <Button variant="primary" type="submit">
                  <FaPaperPlane />
                </Button>
              </InputGroup>
            </Form>
          </Col>
        </Row>

        <div className="footer-bottom">
          <p>&copy; {currentYear} UniTrade. All Rights Reserved.</p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
