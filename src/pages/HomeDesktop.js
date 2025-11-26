import React from 'react';
import { Button, Carousel } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './HomeDesktop.css';

// Importing the images for the carousel
import slide1 from '../assets/1.png';
import slide2 from '../assets/2.png';
import slide3 from '../assets/3.png';
import slide4 from '../assets/4.png';
import slide5 from '../assets/5.png';
import logo from '../assets/logo.png';

const HomeDesktop = () => {
  return (
    <div className="home-desktop-container">
      <div className="hero-section">
        {/* Left Panel */}
        <div className="hero-left-panel">
          <h1>Turn Your Items Into Cash</h1>
          <p>Join thousands of students who are buying and selling on campus. Create your seller account in minutes and start earning today.</p>
          <Button as={Link} to="/register" className="start-selling-btn">START SELLING</Button>
        </div>
        
        {/* Right Panel */}
        <div className="hero-right-panel">
          {/* Logo */}
          <div className="hero-logo-container">
            <img src={logo} alt="UniTrade Logo" className="hero-logo" />
          </div>
          
          {/* Content */}
          <div className="hero-content">
            <div className="big-sharp-deals">
              <div className="big-text">Big</div>
              <div className="sharp-text">SHARP</div>
              <div className="deals-text">DEAL'S</div>
              <div className="deals-line"></div>
            </div>
            
            <div className="outfits-section">
              <div className="at-all">at all</div>
              <div className="outfits-text">outfits here</div>
            </div>
            
            <div className="affordable-section">
              <div className="at-affordable">@ a very affordable</div>
              <div className="price-arrow"></div>
            </div>
          </div>
          
          {/* Product Images */}
          <div className="product-showcase">
            <div className="tshirts-rack">
              <img src={slide3} alt="T-shirts rack" className="tshirts-image" />
            </div>
            <div className="watches-display">
              <img src={slide1} alt="Watches" className="watch-image" />
              <img src={slide2} alt="Watches" className="watch-image" />
              <img src={slide4} alt="Watches" className="watch-image" />
            </div>
          </div>
          
          {/* Team Section */}
          <div className="team-section">
            <span>UniTrade Team</span>
          </div>
          
          {/* Carousel Indicators */}
          <div className="hero-indicators">
            <span className="indicator"></span>
            <span className="indicator active"></span>
            <span className="indicator"></span>
            <span className="indicator"></span>
            <span className="indicator"></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeDesktop;
