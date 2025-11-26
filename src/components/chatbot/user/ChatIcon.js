import React from 'react';

const ChatIcon = ({ width = 32, height = 32, ...props }) => {
  return (
    <svg 
      width={width}
      height={height}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Gradient background */}
      <defs>
        <linearGradient id="botGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      
      {/* Bot head - modern hexagon shape */}
      <path 
        d="M32 8L52 20V44L32 56L12 44V20L32 8Z" 
        fill="url(#botGradient)"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      
      {/* Bot face */}
      <circle cx="24" cy="32" r="4" fill="#fff" />
      <circle cx="40" cy="32" r="4" fill="#fff" />
      
      {/* Smile */}
      <path 
        d="M24 42C24 46.97 27.58 51 32 51C36.42 51 40 46.97 40 42" 
        stroke="#fff" 
        strokeWidth="3" 
        strokeLinecap="round"
        fill="none"
      />
      
      {/* Decorative elements */}
      <circle cx="32" cy="56" r="2" fill="#7C3AED" />
      <circle cx="32" cy="8" r="2" fill="#4F46E5" />
      
      {/* Shine effect */}
      <path 
        d="M32 12L36 18L42 20L36 22L32 28L28 22L22 20L28 18L32 12Z" 
        fill="#fff"
        opacity="0.3"
      />
    </svg>
  );
};

export default ChatIcon;
