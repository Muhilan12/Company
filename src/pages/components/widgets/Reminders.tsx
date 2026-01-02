import React, { useState, useEffect } from 'react';
import { Video } from 'lucide-react';

const Reminders: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  // Handle responsiveness
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 640);
      setIsTablet(width >= 640 && width < 1024);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Responsive values
  const containerPadding = isMobile ? '20px' : isTablet ? '24px' : '28px';
  const titleFontSize = isMobile ? '18px' : isTablet ? '20px' : '22px';
  const meetingFontSize = isMobile ? '22px' : isTablet ? '24px' : '26px';
  const timeFontSize = isMobile ? '16px' : '18px';
  const buttonFontSize = isMobile ? '15px' : '16px';
  const buttonPadding = isMobile ? '14px 20px' : '16px 24px';
  const iconSize = isMobile ? 20 : 22;

  const containerStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: containerPadding,
    border: '1px solid #e5e7eb',
    width: '100%',
    boxSizing: 'border-box',
    maxWidth: '600px',
    margin: '0 auto',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: titleFontSize,
    fontWeight: '700', // Increased to bold (700)
    color: '#1f2937',
    marginBottom: '24px',
    letterSpacing: '-0.025em',
  };

  const meetingTitleStyle: React.CSSProperties = {
    fontSize: meetingFontSize,
    fontWeight: '700', // Increased to bold (700)
    color: '#1f2937',
    marginBottom: '12px',
    letterSpacing: '-0.025em',
    lineHeight: '1.3',
  };

  const timeStyle: React.CSSProperties = {
    fontSize: timeFontSize,
    color: '#6b7280',
    marginBottom: '28px',
    fontWeight: '500',
  };

  const buttonStyle: React.CSSProperties = {
    backgroundColor: '#166534',
    color: '#ffffff',
    border: 'none',
    padding: buttonPadding,
    borderRadius: '12px',
    fontSize: buttonFontSize,
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    width: '100%',
    maxWidth: '280px',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(22, 101, 52, 0.2)',
  };

  // Hover effect handler
  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.backgroundColor = '#15803d';
    e.currentTarget.style.transform = 'translateY(-2px)';
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(22, 101, 52, 0.3)';
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.backgroundColor = '#166534';
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.boxShadow = '0 2px 8px rgba(22, 101, 52, 0.2)';
  };

  return (
    <div  style={{
    ...containerStyle,
    height: "300px",
  }}>
      <div style={titleStyle}>Reminders</div>
      <div style={meetingTitleStyle}>Meeting with Arc Company</div>
      <div style={timeStyle}>Time : 02.00 pm - 04.00 pm</div>
      <button 
        style={buttonStyle}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => alert('Meeting started!')}
      >
        <Video size={iconSize} />
        Start Meeting
      </button>
    </div>
  );
};

export default Reminders;