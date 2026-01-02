import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import DashboardHeader from './widgets/DashboardHeader';
import DashboardUI from './widgets/admin';

const Dashboard: React.FC = () => {
  const [activeMenuItem, setActiveMenuItem] = useState('dashboard');
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [organizationId, setOrganizationId] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('');

  // Get organization data from localStorage
  useEffect(() => {
    const storedOrgs = localStorage.getItem('organizations');
    const accessToken = localStorage.getItem('access_token');
    
    if (!accessToken) {
      // Redirect to login if no token
      window.location.href = '/login';
      return;
    }

    if (storedOrgs) {
      try {
        const orgs = JSON.parse(storedOrgs);
        if (Array.isArray(orgs) && orgs.length > 0) {
          // Get the first organization (you can modify this logic for multiple orgs)
          const primaryOrg = orgs[0];
          setOrganizationId(primaryOrg.organization_id || primaryOrg.id);
          setUserRole(primaryOrg.role || '');
          
          // Also store organizationId in localStorage for consistency
          localStorage.setItem('organizationId', primaryOrg.organization_id || primaryOrg.id);
        } else {
          console.warn('No organizations found in localStorage');
        }
      } catch (error) {
        console.error('Error parsing organizations:', error);
      }
    }
  }, []);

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

  const layoutStyle: React.CSSProperties = {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#ffffff',
  };

  const mainContainerStyle: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#ffffff',
  };

  const contentContainerStyle: React.CSSProperties = {
    backgroundColor: '#e5e7eb',
    borderRadius: '16px',
    margin: isMobile ? '8px' : isTablet ? '16px' : '24px',
    marginTop: '8px',
    padding: isMobile ? '16px' : isTablet ? '24px' : '32px',
    flex: 1,
    overflowY: 'auto',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
  };

  const contentStyle: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: isMobile ? '20px' : isTablet ? '24px' : '32px',
  };

  const mediaQueries = `
    @media (max-width: 1024px) {
      .sidebar-collapse {
        transform: translateX(-100%);
      }
      .main-content-expand {
        margin-left: 0;
      }
    }
    @media (max-width: 768px) {
      .content-container {
        border-radius: 12px;
      }
    }
  `;

  // Check if user has admin role
  const isAdmin = userRole === 'admin';

  return (
    <div style={layoutStyle}>
      <style>{mediaQueries}</style>

      <Sidebar
        activeItem={activeMenuItem}
        onItemClick={setActiveMenuItem}
        isCollapsed={isMobile}
       
      />

      <div
        style={mainContainerStyle}
        className={isMobile ? 'main-content-expand' : ''}
      >
        <Navbar />

        <div style={contentContainerStyle} className="content-container">
          <div style={contentStyle}>
            <DashboardHeader  />

            {/* Admin Dashboard - Only show for admin users */}
            {isAdmin ? (
              organizationId ? (
                <DashboardUI organizationId={organizationId} />
              ) : (
                <div style={{ padding: '24px', color: '#ef4444' }}>
                  Organization not found. Please login again.
                </div>
              )
            ) : (
              <div style={styles.accessDenied}>
                <div style={styles.accessDeniedIcon}>🔒</div>
                <h2 style={styles.accessDeniedTitle}>Access Restricted</h2>
                <p style={styles.accessDeniedText}>
                  You don't have admin privileges to view this dashboard.
                </p>
                <p style={styles.accessDeniedSubtext}>
                  Current role: <strong>{userRole || 'Not assigned'}</strong>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  accessDenied: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    backgroundColor: '#fef2f2',
    borderRadius: '12px',
    border: '1px solid #fee2e2',
    textAlign: 'center' as const,
  },
  accessDeniedIcon: {
    fontSize: '64px',
    marginBottom: '24px',
  },
  accessDeniedTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#dc2626',
    margin: '0 0 12px 0',
  },
  accessDeniedText: {
    fontSize: '16px',
    color: '#57534e',
    margin: '0 0 8px 0',
  },
  accessDeniedSubtext: {
    fontSize: '14px',
    color: '#78716c',
    margin: 0,
  },
};

export default Dashboard;