import { useState, useEffect, useMemo } from 'react';
import { useMediaQuery } from 'react-responsive';

/**
 * Custom hook for comprehensive device detection across the application
 * @returns {Object} Device detection results with the following properties:
 * - isMobile: boolean - true for mobile devices (width <= 991px)
 * - isTablet: boolean - true for tablets (width 768px - 1024px)
 * - isDesktop: boolean - true for desktops (width >= 1025px)
 * - isIOS: boolean - true for iOS devices
 * - isAndroid: boolean - true for Android devices
 * - isMobileDevice: boolean - true for any mobile device (including tablets)
 * - isTouchDevice: boolean - true if the device supports touch
 * - deviceType: string - 'mobile', 'tablet', or 'desktop'
 * - orientation: string - 'portrait' or 'landscape'
 * - isPortrait: boolean - true if device is in portrait mode
 * - isLandscape: boolean - true if device is in landscape mode
 */
const useDeviceDetection = () => {
  // Check if we're in a browser environment
  const isClient = typeof window !== 'undefined';
  
  // Screen size breakpoints
  const isMobileView = useMediaQuery({ maxWidth: 767 });
  const isTabletView = useMediaQuery({ minWidth: 768, maxWidth: 1024 });
  const isDesktopView = useMediaQuery({ minWidth: 1025 });
  
  // Orientation detection
  const isPortrait = useMediaQuery({ query: '(orientation: portrait)' });
  const isLandscape = useMediaQuery({ query: '(orientation: landscape)' });
  
  // User agent and platform detection
  const [userAgent, setUserAgent] = useState('');
  const [platform, setPlatform] = useState('');
  
  // Initialize user agent and platform on client side
  useEffect(() => {
    if (isClient) {
      setUserAgent(navigator.userAgent);
      setPlatform(navigator.platform);
    }
  }, [isClient]);
  
  // Memoize device detection results for performance
  const deviceInfo = useMemo(() => {
    // Default values for SSR
    if (!isClient) {
      return {
        isMobile: false,
        isTablet: false,
        isDesktop: true, // Default to desktop for SSR
        isIOS: false,
        isAndroid: false,
        isMobileDevice: false,
        isTouchDevice: false,
        deviceType: 'desktop',
        orientation: 'portrait',
        isPortrait: true,
        isLandscape: false
      };
    }
    
    // Detect iOS devices (including iPads)
    const iOS = /iPad|iPhone|iPod/.test(userAgent) || 
               (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    
    // Detect Android devices
    const android = /Android/i.test(userAgent);
    
    // Detect touch capability
    const touchCapable = 'ontouchstart' in window || 
                        navigator.maxTouchPoints > 0 || 
                        navigator.msMaxTouchPoints > 0;
    
    // Determine device type based on viewport and user agent
    let deviceType = 'desktop';
    if (isMobileView || (iOS && window.innerWidth <= 991) || (android && window.innerWidth <= 991)) {
      deviceType = 'mobile';
    } else if (isTabletView || (iOS && window.innerWidth <= 1024) || (android && window.innerWidth <= 1024)) {
      deviceType = 'tablet';
    }
    
    return {
      isMobile: isMobileView,
      isTablet: isTabletView,
      isDesktop: isDesktopView,
      isIOS: iOS,
      isAndroid: android,
      isMobileDevice: isMobileView || isTabletView || iOS || android,
      isTouchDevice: touchCapable,
      deviceType,
      orientation: isPortrait ? 'portrait' : 'landscape',
      isPortrait,
      isLandscape
    };
  }, [isClient, userAgent, platform, isMobileView, isTabletView, isDesktopView, isPortrait, isLandscape]);
  
  return deviceInfo;
};

export default useDeviceDetection;
