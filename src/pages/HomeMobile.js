import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import adImage from '../assets/2.png';
import './HomeMobile.css';

const HomeMobile = () => {
  return (
    <section className="hero-section-mobile">
      <Container>
        <Row>
          <Col xs={12}>
            <div className="hero-panel-mobile welcome-panel-mobile">
              <h1 className="display-5 fw-bold">Welcome to UniTrade</h1>
              <p className="lead">Buy and sell products within your university community.</p>
              <Button as={Link} to="/products" variant="light" size="lg">Browse Products</Button>
            </div>
          </Col>
          <Col xs={12}>
            <div className="hero-panel-mobile ad-panel-mobile">
              <div className="ad-content-mobile">
                <h2 className="fw-bold">Get all kinds of smoothies</h2>
                <p>From our trusted sellers</p>
                <Button as={Link} to="/products?category=Food" variant="light">Shop Now</Button>
              </div>
              <img src={adImage} alt="Smoothies" className="ad-image-mobile" />
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default HomeMobile;
