import React, { useState, useEffect } from 'react';
import Navbar from '../pages/components/Navbar';
import Sidebar from '../pages/components/Sidebar';

const Layout = ({ children }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  // Screen size handling
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      setIsTablet(width <= 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Main layout container
  const appContainerStyle = {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#ffffff',
  };

  // Content wrapper for sidebar + main content
  const contentWrapperStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#ffffff',
    marginLeft: isMobile ? 0 : '250px', // Sidebar width offset
  };

  // Main content area
  const mainContentStyle = {
    backgroundColor: '#e5e7eb',
    borderRadius: isMobile ? '12px' : isTablet ? '16px' : '16px',
    margin: isMobile ? '8px' : isTablet ? '16px' : '24px',
    marginTop: isMobile ? '60px' : '100px', // Navbar height offset for mobile
    padding: isMobile ? '16px' : isTablet ? '24px' : '32px',
    flex: 1,
    overflowY: 'auto',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
  };

  // Sidebar container (fixed position)
  const sidebarContainerStyle = {
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    width: '250px',
    backgroundColor: '#ffffff',
    zIndex: 50,
    boxShadow: '2px 0 8px rgba(0, 0, 0, 0.05)',
    transform: isMobile ? 'translateX(-100%)' : 'translateX(0)',
    transition: 'transform 0.3s ease',
  };

  // Navbar container (fixed position)
  const navbarContainerStyle = {
    position: 'fixed',
    top: 0,
    right: 0,
    left: isMobile ? 0 : '250px', // Offset for sidebar
    height: '60px',
    backgroundColor: '#ffffff',
    zIndex: 40,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    transition: 'left 0.3s ease',
  };

  const mediaQueries = `
    @media (max-width: 768px) {
      .main-content {
        border-radius: 12px;
      }
    }
    
    @media (max-width: 1024px) {
      .sidebar-collapsed {
        transform: translateX(-100%);
      }
      .navbar-expanded {
        left: 0;
      }
    }
  `;

  return (
    <div style={appContainerStyle}>
      <style>{mediaQueries}</style>
      
      {/* Sidebar - Fixed on left */}
      <div 
        style={sidebarContainerStyle}
        className={isMobile ? 'sidebar-collapsed' : ''}
      >
        <Sidebar />
      </div>
      
      {/* Main content area */}
      <div style={contentWrapperStyle} className={isMobile ? 'content-wrapper-expanded' : ''}>
        {/* Navbar - Fixed on top */}
        <div 
          style={navbarContainerStyle}
          className={isMobile ? 'navbar-expanded' : ''}
        >
          <Navbar />
        </div>
        
        {/* Main content container */}
        <main style={mainContentStyle} className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;