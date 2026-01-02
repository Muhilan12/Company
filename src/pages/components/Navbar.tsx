import React, { useState, useEffect, useRef } from 'react';
import { Search, Mail, Bell, X, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Notification {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  type?: 'info' | 'warning' | 'urgent' | 'success';
}

const Navbar: React.FC = () => {
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const popupRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Configure your API base URL here
  const API_BASE_URL = 'http://localhost:8000';

  // Get authentication token
  const getAuthToken = () => {
    return localStorage.getItem('access_token') || localStorage.getItem('token');
  };

  // Fetch notifications from API
  const fetchNotifications = async () => {
    const token = getAuthToken();
    if (!token) {
      console.error('No authentication token found');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/tasks/notifications/notifications`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAllNotifications(data);
        
        // Calculate unread count
        const unreadNotifications = data.filter((n: Notification) => !n.is_read);
        setUnreadCount(unreadNotifications.length);
      } else if (response.status === 401) {
        console.error('Unauthorized - Invalid token');
        localStorage.removeItem('access_token');
        localStorage.removeItem('token');
        navigate('/login');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get only unread notifications for display
  const unreadNotifications = allNotifications.filter(n => !n.is_read);

  // Mark notification as read and remove from display
  const markAsRead = async (notificationId: string) => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/notifications/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        // Update all notifications
        setAllNotifications(prev =>
          prev.map(n =>
            n.id === notificationId ? { ...n, is_read: true } : n
          )
        );
        
        // Decrement unread count
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all unread notifications as read
  const markAllAsRead = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      // Get current unread notifications
      const unreadNotifications = allNotifications.filter(n => !n.is_read);
      
      // Mark all unread notifications as read via API
      await Promise.all(
        unreadNotifications.map(n => 
          fetch(`${API_BASE_URL}/tasks/notifications/notifications/${n.id}/read`, {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            }
          })
        )
      );
      
      // Update all notifications in state
      setAllNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getTypeColor = (type?: string) => {
    switch (type) {
      case 'urgent': return { bg: '#fee2e2', text: '#dc2626', border: '#fca5a5' };
      case 'warning': return { bg: '#fef3c7', text: '#d97706', border: '#fbbf24' };
      case 'success': return { bg: '#d1fae5', text: '#059669', border: '#34d399' };
      case 'info': return { bg: '#dbeafe', text: '#2563eb', border: '#60a5fa' };
      default: return { bg: '#f3f4f6', text: '#6b7280', border: '#d1d5db' };
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Implement search functionality here
      console.log('Searching for:', searchQuery);
    }
  };

  // Styles
  const styles = {
    container: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 32px',
      width: '96%',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e5e7eb',
      borderRadius: '12px',
      margin: '16px auto',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
      flexWrap: 'wrap' as const,
      gap: '16px',
    },
    searchContainer: {
      display: 'flex',
      alignItems: 'center',
      backgroundColor: '#f9fafb',
      borderRadius: '12px',
      padding: '10px 16px',
      gap: '12px',
      minWidth: '280px',
      flex: '1 1 300px',
      border: '1px solid #e5e7eb',
      transition: 'all 0.2s ease',
    },
    searchInput: {
      border: 'none',
      background: 'transparent',
      outline: 'none',
      fontSize: '14px',
      color: '#111827',
      width: '100%',
      minWidth: '20%',
    },
    shortcut: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 8px',
      backgroundColor: '#ffffff',
      borderRadius: '6px',
      fontSize: '12px',
      color: '#6b7280',
      border: '1px solid #e5e7eb',
      flexShrink: 0,
    },
    rightSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      flexWrap: 'wrap' as const,
      justifyContent: 'flex-end',
    },
    iconButton: {
      width: '44px',
      height: '44px',
      borderRadius: '50%',
      backgroundColor: '#f9fafb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      border: '1px solid #e5e7eb',
      flexShrink: 0,
      position: 'relative' as const,
      transition: 'all 0.2s ease',
    },
    badge: {
      position: 'absolute' as const,
      top: '4px',
      right: '4px',
      backgroundColor: '#ef4444',
      color: '#ffffff',
      borderRadius: '50%',
      width: '18px',
      height: '18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '10px',
      fontWeight: '600',
      border: '2px solid #ffffff',
    },
    notificationPopup: {
      position: 'absolute' as const,
      top: '60px',
      right: '0',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
      width: '400px',
      maxHeight: '500px',
      overflowY: 'auto' as const,
      zIndex: 1000,
      border: '1px solid #e5e7eb',
    },
    popupHeader: {
      padding: '16px 20px',
      borderBottom: '1px solid #e5e7eb',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky' as const,
      top: 0,
      backgroundColor: '#ffffff',
      borderTopLeftRadius: '12px',
      borderTopRightRadius: '12px',
    },
    popupTitle: {
      margin: 0,
      fontSize: '16px',
      fontWeight: '600',
      color: '#1f2937',
    },
    popupActions: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    markAllReadButton: {
      background: 'none',
      border: 'none',
      color: '#3b82f6',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      padding: '4px 8px',
      borderRadius: '4px',
      transition: 'background-color 0.2s',
    },
    closeButton: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      padding: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    notificationsList: {
      maxHeight: '400px',
      overflowY: 'auto' as const,
    },
    notificationItem: (type?: string) => ({
      padding: '16px 20px',
      borderBottom: '1px solid #f3f4f6',
      cursor: 'pointer',
      backgroundColor: '#f0f9ff',
      transition: 'background-color 0.2s',
      borderLeft: '4px solid #3b82f6',
      position: 'relative' as const,
      '&:hover': {
        backgroundColor: '#f9fafb',
      },
    }),
    notificationHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '4px',
    },
    notificationTitle: {
      margin: 0,
      fontSize: '14px',
      fontWeight: '600',
      color: '#1f2937',
      flex: 1,
    },
    unreadDot: {
      width: '8px',
      height: '8px',
      backgroundColor: '#3b82f6',
      borderRadius: '50%',
      marginTop: '4px',
      flexShrink: 0,
      marginLeft: '8px',
    },
    notificationMessage: {
      margin: '4px 0',
      fontSize: '13px',
      color: '#6b7280',
      lineHeight: '1.4',
    },
    notificationFooter: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '8px',
    },
    notificationTime: {
      fontSize: '12px',
      color: '#9ca3af',
    },
    notificationType: (type?: string) => ({
      fontSize: '10px',
      fontWeight: '600',
      padding: '2px 8px',
      borderRadius: '10px',
      textTransform: 'uppercase' as const,
      backgroundColor: getTypeColor(type).bg,
      color: getTypeColor(type).text,
      border: `1px solid ${getTypeColor(type).border}`,
    }),
    emptyState: {
      padding: '40px 20px',
      textAlign: 'center' as const,
      color: '#9ca3af',
    },
    loadingSpinner: {
      border: '2px solid #f3f4f6',
      borderTop: '2px solid #3b82f6',
      borderRadius: '50%',
      width: '20px',
      height: '20px',
      animation: 'spin 1s linear infinite',
    } as React.CSSProperties,
  };

  const mediaQueries = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @media (max-width: 1024px) {
      .navbar-container {
        padding: 16px 24px;
        width: 94%;
      }
      .search-container {
        min-width: 250px;
        flex: 1 1 250px;
      }
      .notification-popup {
        width: 360px;
      }
    }
    
    @media (max-width: 768px) {
      .navbar-container {
        padding: 12px 16px;
        gap: 12px;
        width: 92%;
      }
      .search-container {
        min-width: 100px;
        flex: 1 1 100%;
        order: 2;
        margin-top: 8px;
      }
      .right-section {
        order: 1;
        width: 100%;
        justify-content: space-between;
      }
      .icon-button {
        width: 40px;
        height: 40px;
      }
      .notification-popup {
        width: 320px;
        right: -60px;
      }
    }
    
    @media (max-width: 480px) {
      .navbar-container {
        padding: 10px 12px;
        border-radius: 8px;
        width: 90%;
      }
      .search-container {
        min-width: 160px;
        padding: 8px 12px;
      }
      .search-input::placeholder {
        font-size: 12px;
      }
      .shortcut {
        display: none;
      }
      .icon-button {
        width: 36px;
        height: 36px;
      }
      .notification-popup {
        width: 90vw;
        right: -20px;
      }
    }
    
    @media (max-width: 360px) {
      .right-section {
        gap: 8px;
      }
      .icon-button {
        width: 32px;
        height: 32px;
      }
    }

    .notification-item:hover {
      background-color: #f9fafb !important;
    }
    
    .icon-button:hover {
      background-color: #f3f4f6;
      transform: translateY(-1px);
    }
    
    .search-container:focus-within {
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
  `;

  return (
    <>
      <style>{mediaQueries}</style>
      <nav style={styles.container} className="navbar-container">
        <form onSubmit={handleSearch} style={styles.searchContainer} className="search-container">
          <Search size={18} color="#9ca3af" />
          <input
            type="text"
            placeholder="Search task, project, or team member..."
            style={styles.searchInput}
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div style={styles.shortcut} className="shortcut">
            <span>⌘</span>
            <span>F</span>
          </div>
        </form>

        <div style={styles.rightSection} className="right-section">
          <button 
            style={styles.iconButton} 
            className="icon-button"
            onClick={() => {/* Implement mail functionality */}}
            title="Messages"
          >
            <Mail size={20} color="#6b7280" />
          </button>
          
          <div style={{ position: 'relative' }}>
            <button
              style={styles.iconButton}
              className="icon-button"
              onClick={() => setShowNotifications(!showNotifications)}
              title="Notifications"
            >
              <Bell size={20} color="#6b7280" />
              {unreadCount > 0 && (
                <span style={styles.badge}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                ref={popupRef}
                style={styles.notificationPopup}
                className="notification-popup"
              >
                <div style={styles.popupHeader}>
                  <h3 style={styles.popupTitle}>
                    Notifications {unreadCount > 0 && `(${unreadCount})`}
                  </h3>
                  <div style={styles.popupActions}>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllAsRead}
                        style={styles.markAllReadButton}
                        title="Mark all as read"
                      >
                        Mark all read
                      </button>
                    )}
                    <button
                      onClick={() => setShowNotifications(false)}
                      style={styles.closeButton}
                      title="Close notifications"
                    >
                      <X size={18} color="#6b7280" />
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div style={styles.emptyState}>
                    <div style={styles.loadingSpinner}></div>
                    <p style={{ margin: '12px 0 0', fontSize: '14px' }}>Loading notifications...</p>
                  </div>
                ) : unreadNotifications.length === 0 ? (
                  <div style={styles.emptyState}>
                    <Bell size={48} color="#d1d5db" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontSize: '14px' }}>No unread notifications</p>
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#9ca3af' }}>
                      You're all caught up!
                    </p>
                  </div>
                ) : (
                  <div style={styles.notificationsList}>
                    {unreadNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        style={styles.notificationItem(notification.type)}
                        className="notification-item"
                        onClick={() => markAsRead(notification.id)}
                        title="Click to mark as read"
                      >
                        <div style={styles.notificationHeader}>
                          <h4 style={styles.notificationTitle}>
                            {notification.title}
                          </h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={styles.unreadDot}></span>
                          </div>
                        </div>
                        <p style={styles.notificationMessage}>
                          {notification.message}
                        </p>
                        <div style={styles.notificationFooter}>
                          <span style={styles.notificationTime}>
                            {formatDate(notification.created_at)}
                          </span>
                          {notification.type && (
                            <span style={styles.notificationType(notification.type)}>
                              {notification.type}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;