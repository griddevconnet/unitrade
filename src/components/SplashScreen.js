import React from 'react';
import './SplashScreen.css';
import logo from '../assets/logo.splash.png';

const SplashScreen = () => {
  return (
    <div className="splash-screen">
      <img src={logo} alt="UniTrade Logo" className="splash-logo" />
    </div>
  );
};

export default SplashScreen;
