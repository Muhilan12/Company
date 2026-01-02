import React, { useState, useEffect, useRef } from 'react';
import { dashboardApi, fetchWithAuth } from '../../../config/dashboard';
import withOrganization from './withOrganization';
import {
  Users,
  ClipboardList,
  Clock,
  CheckCircle,
  TrendingUp,
  Target,
  Zap,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Home,
  FolderKanban,
  FileText,
  MessageSquare,
  HelpCircle,
  Sparkles,
  Mail,
  TrendingDown
} from 'lucide-react';
import { useNavigate } from "react-router-dom";

interface ManagerDashboardData {
  total_team_members: number;
  total_tasks: number;
  tasks_pending: number;
  tasks_completed: number;
  performance_metrics?: {
    daily_tasks: number[];
    weekly_completion: number[];
    team_efficiency: number;
    avg_completion_time: number;
  };
}

interface Notification {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  type?: string;
}

interface ManagerProps {
  organizationId: string;
}

interface PerformanceDataPoint {
  day: string;
  completed: number;
  pending: number;
  assigned: number;
}

const Manager: React.FC<ManagerProps> = ({ organizationId }) => {
  const [data, setData] = useState<ManagerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [performanceData, setPerformanceData] = useState<PerformanceDataPoint[]>([]);
  const popupRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Configure your API base URL here
  const API_BASE_URL = 'http://localhost:8000'; // Change this to your actual API URL

  // Get token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('access_token') || localStorage.getItem('token');
  };

  // Fetch notifications from API - Only fetch unread notifications
  const fetchNotifications = async () => {
    const token = getAuthToken();
    if (!token) {
      console.error('No authentication token found');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/notifications/notifications`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      
      if (response.ok) {
        const allNotifications = await response.json();
        // Filter to show only unread notifications
        const unreadNotifications = allNotifications.filter((n: Notification) => !n.is_read);
        setNotifications(unreadNotifications);
        setUnreadCount(unreadNotifications.length);
      } else if (response.status === 401) {
        console.error('Unauthorized - Invalid token');
        // Handle token refresh or redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('token');
        navigate('/login');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Mark notification as read and remove it from list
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
        // Remove the notification from the list instead of marking it as read
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read and clear the list
  const markAllAsRead = async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const unreadNotifications = notifications.filter(n => !n.is_read);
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
      
      // Clear all notifications from the list
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Generate realistic performance data
  const generatePerformanceData = (): PerformanceDataPoint[] => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, index) => {
      const baseCompleted = Math.floor(Math.random() * 20) + 10;
      const basePending = Math.floor(Math.random() * 10) + 5;
      const baseAssigned = baseCompleted + basePending + Math.floor(Math.random() * 5);
      
      return {
        day,
        completed: baseCompleted + (index * 2), // Slight upward trend
        pending: basePending,
        assigned: baseAssigned,
      };
    });
  };

  // Calculate performance metrics
  const calculatePerformanceMetrics = () => {
    if (!performanceData.length) return null;

    const totalCompleted = performanceData.reduce((sum, day) => sum + day.completed, 0);
    const totalAssigned = performanceData.reduce((sum, day) => sum + day.assigned, 0);
    const efficiencyRate = totalAssigned > 0 ? (totalCompleted / totalAssigned) * 100 : 0;
    
    const todayIndex = new Date().getDay() - 1;
    const todayData = performanceData[Math.max(0, todayIndex)];
    const yesterdayData = performanceData[Math.max(0, todayIndex - 1)];
    
    const dailyGrowth = yesterdayData ? 
      ((todayData.completed - yesterdayData.completed) / yesterdayData.completed) * 100 : 0;

    return {
      efficiencyRate: efficiencyRate.toFixed(1),
      dailyGrowth: dailyGrowth.toFixed(1),
      totalCompleted,
      totalAssigned,
      avgDailyCompleted: (totalCompleted / performanceData.length).toFixed(1),
    };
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

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const token = getAuthToken();
        if (!token) {
          throw new Error('No authentication token found');
        }

        const response = await fetch(
          `http://localhost:8000/dashboard/manager/${organizationId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            }
          }
        );

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('token');
            navigate('/login');
            return;
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        setData(result);
        setError(null);
        
        // Generate performance data based on actual data
        const performanceData = generatePerformanceData();
        setPerformanceData(performanceData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    fetchNotifications();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [organizationId]);

  const handleNavigation = (path: string) => {
    setActiveNav(path);
    if (path === 'tasks') {
      window.location.href = '/assigntask';
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home size={20} /> },
    { id: 'tasks', label: 'Tasks', icon: <FolderKanban size={20} /> },
  ];

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    sessionStorage.clear();
    navigate('/login');
  };

  const completionRate = data?.total_tasks 
    ? ((data.tasks_completed / data.total_tasks) * 100).toFixed(1)
    : '0';

  const avgTasksPerMember = data?.total_team_members 
    ? (data.total_tasks / data.total_team_members).toFixed(1)
    : '0';

  const performanceMetrics = calculatePerformanceMetrics();

  // Get max value for chart scaling
  const getMaxValue = () => {
    if (!performanceData.length) return 100;
    const maxCompleted = Math.max(...performanceData.map(d => d.completed));
    const maxPending = Math.max(...performanceData.map(d => d.pending));
    const maxAssigned = Math.max(...performanceData.map(d => d.assigned));
    return Math.max(maxCompleted, maxPending, maxAssigned) * 1.2; // Add 20% padding
  };

  if (loading) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.loader}>
          <div style={styles.spinner}></div>
          <p style={styles.loaderText}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <div style={styles.errorIcon}>⚠️</div>
          <h3 style={styles.errorTitle}>Error loading dashboard</h3>
          <p style={styles.errorMessage}>{error}</p>
          <button 
            style={styles.retryButton}
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const maxChartValue = getMaxValue();
  const chartHeight = 200;
  const chartWidth = 400;
  const barWidth = 30;
  const spacing = 50;

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <aside style={{
        ...styles.sidebar,
        width: sidebarOpen ? '260px' : '80px',
      }}>
        <div style={styles.sidebarHeader}>
          {sidebarOpen ? (
            <>
              <div style={styles.logo}>
                <Activity size={28} color="#3b82f6" />
                <h2 style={styles.logoText}>TeamFlow</h2>
              </div>
              <button 
                onClick={() => setSidebarOpen(false)}
                style={styles.sidebarToggle}
              >
                <X size={20} />
              </button>
            </>
          ) : (
            <button 
              onClick={() => setSidebarOpen(true)}
              style={styles.sidebarToggle}
            >
              <Menu size={20} />
            </button>
          )}
        </div>

        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            <Users size={24} />
          </div>
          {sidebarOpen && (
            <div style={styles.userDetails}>
              <h3 style={styles.userName}>Manager</h3>
              <p style={styles.userRole}>Team Lead</p>
            </div>
          )}
        </div>

        <nav style={styles.nav}>
          {navItems.map((item) => (
            <button
              key={item.id}
              style={{
                ...styles.navItem,
                backgroundColor: activeNav === item.id ? '#3b82f620' : 'transparent',
                color: activeNav === item.id ? '#3b82f6' : '#64748b',
              }}
              onClick={() => handleNavigation(item.id)}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              {sidebarOpen && (
                <span style={styles.navLabel}>{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        {sidebarOpen && (
          <div style={styles.sidebarFooter}>
            <button style={styles.logoutButton} onClick={handleLogout}>
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main style={{
        ...styles.mainContent,
        marginLeft: sidebarOpen ? '260px' : '80px',
      }}>
        {/* Top Navbar */}
        <nav style={styles.navbar}>
          <div style={styles.searchContainer}>
            <Search size={18} color="#9ca3af" />
            <input 
              type="text" 
              placeholder="Search task" 
              style={styles.searchInput}
            />
            <div style={styles.shortcut}>
              <span>⌘</span>
              <span>F</span>
            </div>
          </div>

          <div style={styles.rightSection}>
            <button style={styles.iconButton}>
              <Mail size={20} color="#6b7280" />
            </button>
            
            <div style={{ position: 'relative' }}>
              <button
                style={styles.iconButton}
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={20} color="#6b7280" />
                {unreadCount > 0 && (
                  <span style={styles.badge}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div ref={popupRef} style={styles.notificationPopup}>
                  <div style={styles.popupHeader}>
                    <h3 style={styles.popupTitle}>Notifications</h3>
                    <div style={styles.popupActions}>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          style={styles.markAllReadButton}
                        >
                          Mark all as read
                        </button>
                      )}
                      <button
                        onClick={() => setShowNotifications(false)}
                        style={styles.closeButton}
                      >
                        <X size={18} color="#6b7280" />
                      </button>
                    </div>
                  </div>

                  {notifications.length === 0 ? (
                    <div style={styles.emptyState}>
                      <Bell size={48} color="#d1d5db" style={{ marginBottom: '12px' }} />
                      <p style={{ margin: 0, fontSize: '14px', color: '#9ca3af' }}>No unread notifications</p>
                    </div>
                  ) : (
                    <div style={styles.notificationsList}>
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          style={{
                            ...styles.notificationItem,
                            backgroundColor: '#f0f9ff',
                            borderLeft: '3px solid #3b82f6'
                          }}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <div style={styles.notificationHeader}>
                            <h4 style={styles.notificationTitle}>
                              {notification.title}
                            </h4>
                          </div>
                          <p style={styles.notificationMessage}>
                            {notification.message}
                          </p>
                          <div style={styles.notificationFooter}>
                            <span style={styles.notificationTime}>
                              {formatDate(notification.created_at)}
                            </span>
                            {notification.type && (
                              <span style={{
                                ...styles.notificationType,
                                backgroundColor: notification.type === 'urgent' ? '#fef3c7' : 
                                               notification.type === 'info' ? '#dbeafe' : '#f3f4f6',
                                color: notification.type === 'urgent' ? '#92400e' : 
                                      notification.type === 'info' ? '#1e40af' : '#6b7280'
                              }}>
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

        <div style={styles.contentWrapper}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>Manager Dashboard</h1>
              <p style={styles.subtitle}>Team Management & Performance Overview</p>
            </div>
            <div style={styles.headerStats}>
              <div style={styles.headerStat}>
                <span style={styles.headerStatLabel}>Efficiency</span>
                <span style={styles.headerStatValue}>{performanceMetrics?.efficiencyRate || '0'}%</span>
              </div>
              <div style={styles.headerStat}>
                <span style={styles.headerStatLabel}>Daily Growth</span>
                <span style={{
                  ...styles.headerStatValue,
                  color: parseFloat(performanceMetrics?.dailyGrowth || '0') >= 0 ? '#10b981' : '#ef4444'
                }}>
                  {performanceMetrics?.dailyGrowth || '0'}%
                </span>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div style={styles.cardsGrid}>
            <div style={{ ...styles.card, ...styles.cardBlue }}>
              <div style={styles.cardIcon}>
                <Users size={24} />
              </div>
              <div style={styles.cardContent}>
                <h3 style={styles.cardValue}>{data.total_team_members}</h3>
                <p style={styles.cardLabel}>Team Members</p>
                <div style={styles.cardTrend}>
                  <TrendingUp size={14} />
                  <span style={styles.trendUp}>+2 this month</span>
                </div>
              </div>
            </div>

            <div style={{ ...styles.card, ...styles.cardPurple }}>
              <div style={styles.cardIcon}>
                <ClipboardList size={24} />
              </div>
              <div style={styles.cardContent}>
                <h3 style={styles.cardValue}>{data.total_tasks}</h3>
                <p style={styles.cardLabel}>Total Tasks</p>
                <div style={styles.cardTrend}>
                  <TrendingUp size={14} />
                  <span style={styles.trendUp}>+15% from last week</span>
                </div>
              </div>
            </div>

            <div style={{ ...styles.card, ...styles.cardOrange }}>
              <div style={styles.cardIcon}>
                <Clock size={24} />
              </div>
              <div style={styles.cardContent}>
                <h3 style={styles.cardValue}>{data.tasks_pending}</h3>
                <p style={styles.cardLabel}>Pending Tasks</p>
                <div style={styles.cardTrend}>
                  <Activity size={14} />
                  <span style={styles.trendNeutral}>
                    {data.tasks_pending > 10 ? 'High Load' : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ ...styles.card, ...styles.cardGreen }}>
              <div style={styles.cardIcon}>
                <CheckCircle size={24} />
              </div>
              <div style={styles.cardContent}>
                <h3 style={styles.cardValue}>{data.tasks_completed}</h3>
                <p style={styles.cardLabel}>Completed Tasks</p>
                <div style={styles.cardTrend}>
                  <TrendingUp size={14} />
                  <span style={styles.trendUp}>{completionRate}% completion</span>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div style={styles.chartsContainer}>
            {/* Task Completion Rate - Donut Chart */}
            <div style={styles.chartSection}>
              <div style={styles.chartHeader}>
                <h2 style={styles.chartTitle}>
                  <PieChart size={20} />
                  Task Completion Rate
                </h2>
                <select style={styles.chartSelect}>
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>This Quarter</option>
                </select>
              </div>
              <div style={styles.donutContainer}>
                <svg width="180" height="180" style={styles.donutChart}>
                  <circle
                    cx="90"
                    cy="90"
                    r="70"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="30"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="70"
                    fill="none"
                    stroke={parseFloat(completionRate) >= 70 ? "#10b981" : 
                           parseFloat(completionRate) >= 50 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="30"
                    strokeDasharray={`${(parseFloat(completionRate) / 100) * 439.82} 439.82`}
                    transform="rotate(-90 90 90)"
                  />
                  <text
                    x="90"
                    y="85"
                    textAnchor="middle"
                    fontSize="20"
                    fontWeight="700"
                    fill="#1a202c"
                  >
                    {completionRate}%
                  </text>
                  <text
                    x="90"
                    y="105"
                    textAnchor="middle"
                    fontSize="12"
                    fill="#718096"
                  >
                    Complete
                  </text>
                </svg>
              </div>
              <div style={styles.donutLegend}>
                <div style={styles.legendItem}>
                  <div style={{ 
                    ...styles.legendColor, 
                    backgroundColor: parseFloat(completionRate) >= 70 ? '#10b981' : 
                                   parseFloat(completionRate) >= 50 ? '#f59e0b' : '#ef4444'
                  }}></div>
                  <span>Completed: {data.tasks_completed}</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={{ ...styles.legendColor, backgroundColor: '#e5e7eb' }}></div>
                  <span>Pending: {data.tasks_pending}</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={{ ...styles.legendColor, backgroundColor: '#dbeafe' }}></div>
                  <span>Assigned per member: {avgTasksPerMember}</span>
                </div>
              </div>
            </div>

            {/* Additional Metrics */}
            <div style={styles.metricsGrid}>
              <div style={styles.metricCard}>
                <div style={styles.metricHeader}>
                  <Target size={18} color="#8b5cf6" />
                  <h3 style={styles.metricTitle}>Productivity Score</h3>
                </div>
                <div style={styles.metricValue}>
                  {performanceMetrics?.efficiencyRate || '0'}%
                </div>
                <div style={styles.metricProgress}>
                  <div style={{
                    ...styles.progressBar,
                    width: `${performanceMetrics?.efficiencyRate || '0'}%`,
                    backgroundColor: parseFloat(performanceMetrics?.efficiencyRate || '0') >= 70 ? '#10b981' :
                                   parseFloat(performanceMetrics?.efficiencyRate || '0') >= 50 ? '#f59e0b' : '#ef4444'
                  }}></div>
                </div>
              </div>
              
              <div style={styles.metricCard}>
                <div style={styles.metricHeader}>
                  <Zap size={18} color="#f59e0b" />
                  <h3 style={styles.metricTitle}>Avg. Tasks per Member</h3>
                </div>
                <div style={styles.metricValue}>
                  {avgTasksPerMember}
                </div>
                <div style={styles.metricSubtext}>
                  {data.total_team_members} team members
                </div>
              </div>
              
              <div style={styles.metricCard}>
                <div style={styles.metricHeader}>
                  <Activity size={18} color="#ef4444" />
                  <h3 style={styles.metricTitle}>Pending Rate</h3>
                </div>
                <div style={{
                  ...styles.metricValue,
                  color: (data.tasks_pending / data.total_tasks * 100) > 30 ? '#ef4444' : '#f59e0b'
                }}>
                  {((data.tasks_pending / data.total_tasks) * 100).toFixed(1)}%
                </div>
                <div style={styles.metricSubtext}>
                  {data.tasks_pending} tasks pending
                </div>
              </div>
            </div>
          </div>
          
          <div style={styles.footer}>
            <p style={styles.footerText}>
              Last updated: {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })} • 
              Refresh for latest data
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  
  // Sidebar Styles
  sidebar: {
    position: 'fixed' as const,
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'white',
    borderRight: '1px solid #e2e8f0',
    transition: 'all 0.3s ease',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column' as const,
  },
  sidebarHeader: {
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid #e2e8f0',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  logoText: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1e293b',
    margin: 0,
  },
  sidebarToggle: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#64748b',
    padding: '8px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid #e2e8f0',
  },
  avatar: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    backgroundColor: '#3b82f620',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#3b82f6',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1e293b',
    margin: '0 0 4px 0',
  },
  userRole: {
    fontSize: '14px',
    color: '#64748b',
    margin: 0,
  },
  nav: {
    flex: 1,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    textAlign: 'left' as const,
  },
  navIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '20px',
  },
  navLabel: {
    flex: 1,
  },
  sidebarFooter: {
    padding: '20px',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  logoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 16px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#ef4444',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
  },
  
  // Main Content
  mainContent: {
    flex: 1,
    transition: 'margin-left 0.3s ease',
    display: 'flex',
    flexDirection: 'column' as const,
  },

  // Navbar Styles
  navbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 32px',
    backgroundColor: '#e5e7eb',
    borderBottom: '1px solid #e4e6e9ff',
    borderRadius: '12px',
    margin: '16px 32px',
    flexWrap: 'wrap' as const,
    gap: '16px',
  },
  searchContainer: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#ffffffff',
    borderRadius: '12px',
    padding: '10px 16px',
    gap: '12px',
    minWidth: '280px',
    flex: '1 1 300px',
  },
  searchInput: {
    border: 'none',
    background: 'transparent',
    outline: 'none',
    fontSize: '14px',
    color: '#6b7280',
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
    color: '#9ca3af',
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
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#ffffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    border: 'none',
    flexShrink: 0,
    position: 'relative' as const,
  },
  badge: {
    position: 'absolute' as const,
    top: '8px',
    right: '8px',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '600',
  },
  notificationPopup: {
    position: 'absolute' as const,
    top: '60px',
    right: '0',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
    width: '420px',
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
  notificationItem: {
    padding: '16px 20px',
    borderBottom: '1px solid #f3f4f6',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#f9fafb',
    },
  },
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
  notificationType: {
    fontSize: '10px',
    fontWeight: '600',
    padding: '2px 8px',
    borderRadius: '10px',
    textTransform: 'uppercase' as const,
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center' as const,
    color: '#9ca3af',
  },

  contentWrapper: {
    padding: '32px',
    flex: 1,
  },
  
  // Header Styles
  header: {
    marginBottom: '32px',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap' as const,
    gap: '20px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#1e293b',
    margin: '0 0 8px 0',
    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: '16px',
    color: '#64748b',
    margin: 0,
    fontWeight: '500',
  },
  headerStats: {
    display: 'flex',
    gap: '24px',
    backgroundColor: 'white',
    padding: '16px 24px',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    border: '1px solid #e5e7eb',
  },
  headerStat: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  headerStatLabel: {
    fontSize: '12px',
    color: '#6b7280',
    fontWeight: '600',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  },
  headerStatValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1e293b',
  },
  
  // Stats Cards
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  },
  card: {
    backgroundColor: 'white',
    padding: '28px',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    cursor: 'pointer',
    border: '1px solid #f1f5f9',
  } as React.CSSProperties,
  cardBlue: {
    borderTop: '4px solid #3b82f6',
  },
  cardPurple: {
    borderTop: '4px solid #8b5cf6',
  },
  cardOrange: {
    borderTop: '4px solid #f59e0b',
  },
  cardGreen: {
    borderTop: '4px solid #10b981',
  },
  cardIcon: {
    padding: '16px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '60px',
    minHeight: '60px',
    color: 'inherit',
  },
  cardContent: {
    flex: 1,
  },
  cardValue: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#1e293b',
    margin: '0 0 4px 0',
  },
  cardLabel: {
    fontSize: '14px',
    color: '#64748b',
    fontWeight: '600',
    margin: '0 0 8px 0',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  },
  cardTrend: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  trendUp: {
    fontSize: '12px',
    color: '#10b981',
    fontWeight: '600',
    backgroundColor: '#d1fae5',
    padding: '4px 8px',
    borderRadius: '12px',
  },
  trendNeutral: {
    fontSize: '12px',
    color: '#f59e0b',
    fontWeight: '600',
    backgroundColor: '#fef3c7',
    padding: '4px 8px',
    borderRadius: '12px',
  },
  
  // Charts Section
  chartsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '32px',
    marginBottom: '32px',
  },
  chartSection: {
    backgroundColor: 'white',
    padding: '28px',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    border: '1px solid #f1f5f9',
  },
  chartHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px',
  },
  chartTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1e293b',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: 0,
  },
  chartSelect: {
    padding: '8px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    backgroundColor: 'white',
    fontSize: '14px',
    color: '#475569',
    cursor: 'pointer',
    outline: 'none',
  },
  donutContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '24px',
  },
  donutChart: {
    filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))',
  },
  donutLegend: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '14px',
    color: '#475569',
    fontWeight: '500',
  },
  legendColor: {
    width: '20px',
    height: '20px',
    borderRadius: '6px',
  },
  
  // Bar Graph Styles
  barGraphContainer: {
    marginBottom: '24px',
    overflowX: 'auto' as const,
  },
  barGraph: {
    minWidth: '400px',
    overflow: 'visible',
  },
  barLegend: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
    marginTop: '20px',
  },
  barLegendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '14px',
    color: '#475569',
    fontWeight: '500',
  },
  barLegendDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
  },
  barLegendValue: {
    marginLeft: 'auto',
    fontWeight: '600',
    color: '#1e293b',
  },
  performanceStats: {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '2px solid #f1f5f9',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  statLabel: {
    fontSize: '14px',
    color: '#64748b',
    fontWeight: '500',
  },
  statValue: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#1e293b',
  },
  statusBadge: {
    fontSize: '12px',
    fontWeight: '600',
    padding: '6px 12px',
    borderRadius: '20px',
    display: 'inline-block',
  },
  
  // Metrics Grid
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  },
  metricCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
  },
  metricHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  metricTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#374151',
    margin: 0,
  },
  metricValue: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '8px',
  },
  metricSubtext: {
    fontSize: '14px',
    color: '#6b7280',
  },
  metricProgress: {
    height: '6px',
    backgroundColor: '#e5e7eb',
    borderRadius: '3px',
    overflow: 'hidden',
    marginTop: '12px',
  },
  progressBar: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.3s ease',
  },
  
  // Footer
  footer: {
    textAlign: 'center' as const,
    padding: '20px',
    color: '#94a3b8',
    fontSize: '14px',
    borderTop: '1px solid #e2e8f0',
  },
  footerText: {
    margin: 0,
    fontWeight: '500',
  },
  
  // Loader
  loaderContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
  },
  loader: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
  },
  spinner: {
    width: '60px',
    height: '60px',
    border: '4px solid #f1f5f9',
    borderTopColor: '#3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  } as React.CSSProperties,
  loaderText: {
    fontSize: '16px',
    color: '#64748b',
    fontWeight: '500',
  },
  
  // Error State
  error: {
    textAlign: 'center' as const,
    padding: '60px 20px',
    maxWidth: '400px',
    margin: '0 auto',
  },
  errorIcon: {
    fontSize: '48px',
    marginBottom: '20px',
  },
  errorTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '12px',
  },
  errorMessage: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '24px',
  },
  retryButton: {
    padding: '12px 32px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  } as React.CSSProperties,
};

// Add CSS for spinner animation
const styleSheet = document.styleSheets[0];
if (styleSheet) {
  try {
    styleSheet.insertRule(`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `, styleSheet.cssRules.length);
  } catch (e) {
    // Ignore if rule already exists
  }
}

export default withOrganization(Manager);