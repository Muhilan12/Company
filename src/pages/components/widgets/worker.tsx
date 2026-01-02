// Worker.tsx
import React, { useState, useEffect, useRef } from 'react';
import { dashboardApi, fetchWithAuth } from '../../../config/dashboard';
import withOrganization from './withOrganization';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Clock,
  CheckCircle,
  User,
  Settings,
  LogOut,
  BarChart3,
  TrendingUp,
  Activity,
  Target,
  Zap,
  Award,
  Home,
  Menu,
  X,
  Bell,
  ChevronRight,
  Calendar,
  PieChart,
  LineChart as WaveChartIcon,
  Search,
  Mail,
  TrendingDown,
  Users
} from 'lucide-react';

interface WorkerDashboardData {
  total_assigned_tasks: number;
  tasks_pending: number;
  tasks_completed: number;
  performance_metrics?: {
    daily_completion: number[];
    weekly_avg: number;
    efficiency_score: number;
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

interface WorkerProps {
  organizationId: string;
}

interface DailyPerformance {
  day: string;
  completed: number;
  target: number;
  efficiency: number;
}

const Worker: React.FC<WorkerProps> = ({ organizationId }) => {
  const [data, setData] = useState<WorkerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [performanceData, setPerformanceData] = useState<DailyPerformance[]>([]);
  const popupRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Configure your API base URL here
  const API_BASE_URL = 'http://localhost:8000';

  // Get token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('access_token') || localStorage.getItem('token');
  };

  // Fetch notifications - Only unread notifications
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
        localStorage.removeItem('access_token');
        localStorage.removeItem('token');
        navigate('/login');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Mark notification as read and remove from list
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
        // Remove the notification from the list
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read and clear list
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

  // Generate realistic performance data for the past 7 days
  const generatePerformanceData = (): DailyPerformance[] => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    
    return days.map((day, index) => {
      const baseCompleted = Math.floor(Math.random() * 8) + 3; // 3-10 tasks per day
      const target = 8; // Daily target
      const efficiency = (baseCompleted / target) * 100;
      
      return {
        day,
        completed: baseCompleted,
        target,
        efficiency: Math.min(100, efficiency),
      };
    });
  };

  // Calculate performance metrics
  const calculatePerformanceMetrics = () => {
    if (!performanceData.length || !data) return null;

    const totalCompleted = data.tasks_completed;
    const totalAssigned = data.total_assigned_tasks;
    const completionRate = totalAssigned > 0 ? (totalCompleted / totalAssigned) * 100 : 0;
    
    const weeklyCompleted = performanceData.reduce((sum, day) => sum + day.completed, 0);
    const weeklyEfficiency = performanceData.reduce((sum, day) => sum + day.efficiency, 0) / performanceData.length;
    
    const streak = calculateStreak();
    const efficiencyScore = Math.min(100, (completionRate * 0.6) + (weeklyEfficiency * 0.4));

    return {
      completionRate: completionRate.toFixed(1),
      efficiencyScore: efficiencyScore.toFixed(1),
      weeklyCompleted,
      streak,
      dailyAverage: (weeklyCompleted / performanceData.length).toFixed(1),
    };
  };

  // Calculate streak of consecutive days meeting targets
  const calculateStreak = () => {
    let streak = 0;
    for (let i = performanceData.length - 1; i >= 0; i--) {
      if (performanceData[i].completed >= performanceData[i].target) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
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
          `http://localhost:8000/dashboard/worker/${organizationId}`,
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
        
        // Generate performance data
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

    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [organizationId]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    sessionStorage.clear();
    navigate('/login');
  };

  const completionRate = data && data.total_assigned_tasks > 0 
    ? (data.tasks_completed / data.total_assigned_tasks) * 100 
    : 0;
  const completionRateStr = completionRate.toFixed(1);

  const performanceMetrics = calculatePerformanceMetrics();

  // Get max value for chart scaling
  const getMaxValue = () => {
    if (!performanceData.length) return 10;
    const maxCompleted = Math.max(...performanceData.map(d => d.completed));
    const maxTarget = Math.max(...performanceData.map(d => d.target));
    return Math.max(maxCompleted, maxTarget) * 1.2;
  };

  // Generate bar chart data
  const maxChartValue = getMaxValue();
  const chartHeight = 200;
  const barWidth = 25;
  const spacing = 40;

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContent}>
          <div style={{ textAlign: 'center' }}>
            <div style={styles.spinner}></div>
            <p style={{ marginTop: '16px', color: '#6b7280' }}>Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContent}>
          <div style={styles.errorBox}>
            <div style={styles.errorIcon}>
              <div style={{ fontSize: '24px' }}>⚠️</div>
            </div>
            <h3 style={styles.errorTitle}>Unable to load dashboard</h3>
            <p style={styles.errorMessage}>{error}</p>
            <button
              onClick={() => window.location.reload()}
              style={styles.retryButton}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#7c3aed'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#8b5cf6'}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/worker/dashboard' },
    { id: 'tasks', label: 'Tasks', icon: <ClipboardList size={20} />, path: '/assigntask' },
  ];

  const statsCards = [
    {
      title: 'Total Tasks',
      value: data.total_assigned_tasks,
      icon: <ClipboardList size={24} />,
      iconColor: '#8b5cf6',
      iconBg: '#f5f3ff',
      trend: 'Active',
      trendColor: '#8b5cf6',
      trendBg: '#f5f3ff',
      description: 'You are managing your tasks',
    },
    {
      title: 'Pending Tasks',
      value: data.tasks_pending,
      icon: <Clock size={24} />,
      iconColor: '#f59e0b',
      iconBg: '#fef3c7',
      trend: data.tasks_pending > 3 ? 'High Priority' : 'In Progress',
      trendColor: data.tasks_pending > 3 ? '#ef4444' : '#f59e0b',
      trendBg: data.tasks_pending > 3 ? '#fee2e2' : '#fef3c7',
      description: 'Active tasks remaining',
    },
    {
      title: 'Completed Tasks',
      value: data.tasks_completed,
      icon: <CheckCircle size={24} />,
      iconColor: '#10b981',
      iconBg: '#d1fae5',
      trend: 'Completed',
      trendColor: '#10b981',
      trendBg: '#d1fae5',
      description: 'Great work! Keep it up',
    },
  ];

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <div style={styles.sidebarHeaderContent}>
            {sidebarOpen && (
              <div style={styles.logoContainer}>
                <div style={styles.logo}>
                  <User style={{ color: 'white' }} size={24} />
                </div>
                <div>
                  <h2 style={styles.logoTitle}>Worker Dashboard</h2>
                  <p style={styles.logoSubtitle}>Active Status</p>
                </div>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={styles.toggleButton}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <nav style={styles.nav}>
          <ul style={styles.navList}>
            {navigationItems.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.path || '#'}
                  onClick={() => setActiveNav(item.id)}
                  style={{
                    ...styles.navItem,
                    ...(activeNav === item.id && styles.activeNavItem),
                  }}
                  onMouseOver={(e) => {
                    if (activeNav !== item.id) {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (activeNav !== item.id) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <div style={styles.navIconContainer}>
                    <div style={{
                      ...styles.navIcon,
                      backgroundColor: activeNav === item.id ? 'white' : '#f3f4f6',
                    }}>
                      {item.icon}
                    </div>
                    {sidebarOpen && <span style={styles.navLabel}>{item.label}</span>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div style={styles.sidebarFooter}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              style={styles.footerButton}
              onClick={handleLogout}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: '#fee2e2' }}>
                <LogOut size={20} color="#ef4444" />
              </div>
              {sidebarOpen && <span style={{ color: '#ef4444' }}>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Navbar */}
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

        <main style={styles.main}>
          {/* Stats Grid */}
          <div style={styles.statsGrid}>
            {statsCards.map((card, index) => (
              <div 
                key={index} 
                style={styles.statCard}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.12)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                }}
              >
                <div style={styles.statCardHeader}>
                  <div style={{
                    ...styles.statIconContainer,
                    backgroundColor: card.iconBg,
                    color: card.iconColor,
                  }}>
                    {card.icon}
                  </div>
                  <span style={{
                    ...styles.statTrend,
                    backgroundColor: card.trendBg,
                    color: card.trendColor,
                  }}>
                    {card.trend}
                  </span>
                </div>
                <h3 style={styles.statValue}>{card.value}</h3>
                <p style={styles.statTitle}>{card.title}</p>
                <div style={styles.statDivider}>
                  <p style={styles.statDescription}>{card.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Progress Overview */}
          <div style={styles.progressCard}>
            <div style={styles.progressHeader}>
              <div>
                <h2 style={styles.progressTitle}>Progress Overview</h2>
                <p style={styles.progressSubtitle}>Your task completion progress</p>
              </div>
              <div style={styles.waveChartHeader}>
                <BarChart3 size={20} />
                <span style={styles.waveChartLabel}>Performance Chart</span>
              </div>
            </div>

            <div style={styles.progressGrid}>
              {/* Progress Details */}
              <div style={styles.progressDetails}>
                <div style={styles.overallProgress}>
                  <div style={styles.progressLabels}>
                    <span style={styles.progressLabel}>Overall Progress</span>
                    <span style={styles.progressPercentage}>{completionRateStr}%</span>
                  </div>
                  <div style={styles.progressBar}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${completionRate}%`,
                        background: completionRate >= 70 
                          ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)' 
                          : completionRate >= 40 
                          ? 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)'
                          : 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)',
                      }}
                    ></div>
                  </div>
                </div>

                <div style={styles.statsContainer}>
                  <div style={{ ...styles.statBox, backgroundColor: '#d1fae5' }}>
                    <div style={{ ...styles.statBoxIcon, backgroundColor: '#a7f3d0' }}>
                      <CheckCircle size={22} style={{ color: '#10b981' }} />
                    </div>
                    <div>
                      <p style={{ ...styles.statBoxValue, color: '#065f46' }}>{data.tasks_completed}</p>
                      <p style={{ ...styles.statBoxLabel, color: '#065f46' }}>Completed</p>
                    </div>
                  </div>
                  <div style={{ ...styles.statBox, backgroundColor: '#fef3c7' }}>
                    <div style={{ ...styles.statBoxIcon, backgroundColor: '#fde68a' }}>
                      <Clock size={22} style={{ color: '#f59e0b' }} />
                    </div>
                    <div>
                      <p style={{ ...styles.statBoxValue, color: '#92400e' }}>{data.tasks_pending}</p>
                      <p style={{ ...styles.statBoxLabel, color: '#92400e' }}>Pending</p>
                    </div>
                  </div>
                </div>

                <div style={styles.dailyTarget}>
                  <Activity size={22} style={styles.targetIcon} />
                  <div>
                    <p style={styles.targetTitle}>
                      {performanceMetrics?.streak || 0} Day Streak
                    </p>
                    <p style={styles.targetMessage}>
                      {performanceMetrics && performanceMetrics.streak >= 3 
                        ? '🔥 Amazing streak! Keep going!' 
                        : performanceMetrics && performanceMetrics.streak >= 1 
                        ? '👍 Good progress, maintain consistency' 
                        : '⚡ Start your streak today!'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div style={styles.waveChartContainer}>
                <div>
                  <span style={styles.waveChartLabel}>Performance </span>
                </div>
                <div style={styles.performanceMetrics}>
                  <div style={styles.metricItem}>
                    <div style={styles.metricLabel}>
                      <Target size={16} />
                      <span>Avg. Daily Tasks</span>
                    </div>
                    <div style={styles.metricValue}>
                      {performanceMetrics?.dailyAverage || '0'}
                    </div>
                  </div>
                  <div style={styles.metricItem}>
                    <div style={styles.metricLabel}>
                      <Zap size={16} />
                      <span>Weekly Total</span>
                    </div>
                    <div style={styles.metricValue}>
                      {performanceMetrics?.weeklyCompleted || '0'}
                    </div>
                  </div>
                  <div style={styles.metricItem}>
                    <div style={styles.metricLabel}>
                      <TrendingUp size={16} />
                      <span>Efficiency</span>
                    </div>
                    <div style={{
                      ...styles.metricValue,
                      color: parseFloat(performanceMetrics?.efficiencyScore || '0') >= 70 ? '#10b981' :
                            parseFloat(performanceMetrics?.efficiencyScore || '0') >= 50 ? '#f59e0b' : '#ef4444'
                    }}>
                      {performanceMetrics?.efficiencyScore || '0'}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={styles.quickActions}>
            <div style={styles.quickActionsContent}>
              <div>
                <h3 style={styles.quickActionsTitle}>Ready for your next task?</h3>
                <p style={styles.quickActionsDescription}>View assigned tasks and track your progress</p>
              </div>
              <Link
                to="/assigntask"
                style={styles.viewTasksButton}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#f5f3ff';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.2)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                }}
              >
                <ClipboardList size={20} />
                <span>View Tasks</span>
                <ChevronRight size={20} />
              </Link>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer style={styles.footer}>
          <p style={styles.footerText}>
            Dashboard updated: {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })} • Real-time task tracking enabled
          </p>
        </footer>
      </div>

      {/* Add CSS animation for spinner */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    height: '100vh',
    backgroundColor: '#f9fafb',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  } as React.CSSProperties,
  
  // Sidebar styles
  sidebar: {
    width: '256px',
    backgroundColor: 'white',
    borderRight: '1px solid #e5e7eb',
    transition: 'all 0.3s ease',
    display: 'flex',
    flexDirection: 'column' as const,
    position: 'fixed' as const,
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 1000,
  } as React.CSSProperties,
  sidebarHeader: {
    padding: '24px',
    borderBottom: '1px solid #e5e7eb',
  } as React.CSSProperties,
  sidebarHeaderContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as React.CSSProperties,
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  } as React.CSSProperties,
  logo: {
    width: '40px',
    height: '40px',
    background: 'linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,
  logoTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#111827',
    margin: 0,
  } as React.CSSProperties,
  logoSubtitle: {
    fontSize: '12px',
    color: '#6b7280',
    margin: 0,
  } as React.CSSProperties,
  toggleButton: {
    padding: '8px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    borderRadius: '8px',
    color: '#4b5563',
  } as React.CSSProperties,
  nav: {
    flex: 1,
    padding: '16px',
  } as React.CSSProperties,
  navList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  } as React.CSSProperties,
  navItem: {
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderRadius: '8px',
    transition: 'background-color 0.2s, color 0.2s',
    color: '#374151',
  } as React.CSSProperties,
  activeNavItem: {
    backgroundColor: '#f5f3ff',
    color: '#7c3aed',
  } as React.CSSProperties,
  navIconContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  } as React.CSSProperties,
  navIcon: {
    padding: '6px',
    borderRadius: '6px',
  } as React.CSSProperties,
  navLabel: {
    fontSize: '14px',
    fontWeight: 500,
  } as React.CSSProperties,
  sidebarFooter: {
    padding: '16px',
    borderTop: '1px solid #e5e7eb',
  } as React.CSSProperties,
  footerButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    padding: '12px',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#374151',
    cursor: 'pointer',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
  } as React.CSSProperties,
  mainContent: {
    flex: 1,
    marginLeft: '256px',
    transition: 'margin-left 0.3s ease',
    overflow: 'auto',
  } as React.CSSProperties,
  
  // Navbar styles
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

  main: {
    padding: '32px',
  } as React.CSSProperties,
  
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  } as React.CSSProperties,
  
  statCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '28px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    cursor: 'pointer',
  } as React.CSSProperties,
  
  statCardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '20px',
  } as React.CSSProperties,
  
  statIconContainer: {
    padding: '14px',
    borderRadius: '14px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  } as React.CSSProperties,
  
  statTrend: {
    padding: '6px 14px',
    fontSize: '12px',
    fontWeight: 600,
    borderRadius: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
  } as React.CSSProperties,
  
  statValue: {
    fontSize: '36px',
    fontWeight: 800,
    color: '#111827',
    margin: '0 0 6px 0',
    textShadow: '0 2px 4px rgba(0,0,0,0.05)',
  } as React.CSSProperties,
  
  statTitle: {
    fontSize: '14px',
    color: '#6b7280',
    fontWeight: 600,
    margin: 0,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  } as React.CSSProperties,
  
  statDivider: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '2px solid #f3f4f6',
  } as React.CSSProperties,
  
  statDescription: {
    fontSize: '13px',
    color: '#9ca3af',
    margin: 0,
    fontWeight: 500,
  } as React.CSSProperties,
  
  progressCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    padding: '32px',
    marginBottom: '32px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  } as React.CSSProperties,
  
  progressHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '32px',
    flexWrap: 'wrap' as const,
    gap: '16px',
  } as React.CSSProperties,
  
  progressTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#111827',
    margin: 0,
  } as React.CSSProperties,
  
  progressSubtitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '6px 0 0 0',
  } as React.CSSProperties,
  
  waveChartHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 20px',
    backgroundColor: '#f5f3ff',
    borderRadius: '10px',
    color: '#7c3aed',
    boxShadow: '0 2px 6px rgba(124, 58, 237, 0.1)',
  } as React.CSSProperties,
  
  waveChartLabel: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#111827',
  } as React.CSSProperties,
  
  progressGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '32px',
  } as React.CSSProperties,
  
  waveChartContainer: {
    background: 'linear-gradient(135deg, #faf5ff 0%, #ffffff 100%)',
    borderRadius: '16px',
    border: '2px solid #f3f4f6',
    padding: '28px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
  } as React.CSSProperties,
  
  waveChartHeaderInner: {
    marginBottom: '28px',
  } as React.CSSProperties,
  
  waveChartTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#111827',
    margin: '0 0 12px 0',
  } as React.CSSProperties,
  
  waveChartValue: {
    fontSize: '32px',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: '0 0 6px 0',
  } as React.CSSProperties,
  
  waveChartDescription: {
    fontSize: '13px',
    color: '#6b7280',
    margin: '4px 0 0 0',
    fontWeight: 500,
  } as React.CSSProperties,
  
  svgContainer: {
    position: 'relative' as const,
    height: '220px',
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.04)',
  } as React.CSSProperties,
  
  barGraph: {
    width: '100%',
    height: '200px',
    overflow: 'visible',
  } as React.CSSProperties,
  
  waveLegend: {
    display: 'flex',
    gap: '20px',
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '2px solid #f3f4f6',
    justifyContent: 'center',
    flexWrap: 'wrap' as const,
  } as React.CSSProperties,
  
  waveLegendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  } as React.CSSProperties,
  
  waveLegendDot: {
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  } as React.CSSProperties,
  
  waveLegendText: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#374151',
  } as React.CSSProperties,
  
  waveLegendValue: {
    fontSize: '16px',
    fontWeight: 700,
    color: '#111827',
  } as React.CSSProperties,
  
  progressDetails: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px',
  } as React.CSSProperties,
  
  overallProgress: {
    marginBottom: '16px',
  } as React.CSSProperties,
  
  progressLabels: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '14px',
  } as React.CSSProperties,
  
  progressLabel: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#374151',
  } as React.CSSProperties,
  
  progressPercentage: {
    fontSize: '20px',
    fontWeight: 800,
    color: '#111827',
    textShadow: '0 2px 4px rgba(0,0,0,0.05)',
  } as React.CSSProperties,
  
  progressBar: {
    height: '14px',
    backgroundColor: '#e5e7eb',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.06)',
  } as React.CSSProperties,
  
  progressFill: {
    height: '100%',
    borderRadius: '8px',
    transition: 'width 0.5s ease',
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
  } as React.CSSProperties,
  
  statsContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  } as React.CSSProperties,
  
  statBox: {
    padding: '20px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  } as React.CSSProperties,
  
  statBoxIcon: {
    padding: '10px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
  } as React.CSSProperties,
  
  statBoxValue: {
    fontSize: '28px',
    fontWeight: 800,
    margin: '0 0 4px 0',
    textShadow: '0 2px 4px rgba(0,0,0,0.05)',
  } as React.CSSProperties,
  
  statBoxLabel: {
    fontSize: '12px',
    fontWeight: 600,
    margin: 0,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  } as React.CSSProperties,
  
  dailyTarget: {
    background: 'linear-gradient(135deg, #f5f3ff 0%, #e0e7ff 100%)',
    padding: '20px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    boxShadow: '0 2px 8px rgba(124, 58, 237, 0.1)',
  } as React.CSSProperties,
  
  targetIcon: {
    color: '#7c3aed',
  } as React.CSSProperties,
  
  targetTitle: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#111827',
    margin: 0,
  } as React.CSSProperties,
  
  targetMessage: {
    fontSize: '13px',
    color: '#6d28d9',
    margin: '6px 0 0 0',
    fontWeight: 500,
  } as React.CSSProperties,
  
  performanceMetrics: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
    backgroundColor: '#f8fafc',
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
  } as React.CSSProperties,
  
  metricItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '12px',
    borderBottom: '1px solid #e5e7eb',
  } as React.CSSProperties,
  
  metricLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#4b5563',
  } as React.CSSProperties,
  
  metricValue: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#111827',
  } as React.CSSProperties,
  
  quickActions: {
    marginTop: '32px',
    background: 'linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)',
    borderRadius: '16px',
    padding: '32px',
    color: 'white',
    boxShadow: '0 8px 20px rgba(139, 92, 246, 0.3)',
  } as React.CSSProperties,
  
  quickActionsContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as React.CSSProperties,
  
  quickActionsTitle: {
    fontSize: '22px',
    fontWeight: 700,
    margin: '0 0 10px 0',
  } as React.CSSProperties,
  
  quickActionsDescription: {
    fontSize: '14px',
    opacity: 0.9,
    margin: 0,
  } as React.CSSProperties,
  
  viewTasksButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: 'white',
    color: '#8b5cf6',
    padding: '14px 28px',
    borderRadius: '10px',
    border: 'none',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  } as React.CSSProperties,
  
  footer: {
    borderTop: '1px solid #e5e7eb',
    padding: '20px 32px',
    backgroundColor: 'white',
  } as React.CSSProperties,
  
  footerText: {
    textAlign: 'center' as const,
    fontSize: '13px',
    color: '#6b7280',
    margin: 0,
    fontWeight: 500,
  } as React.CSSProperties,
  
  loadingContainer: {
    display: 'flex',
    height: '100vh',
    backgroundColor: '#f9fafb',
  } as React.CSSProperties,
  
  loadingContent: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,
  
  spinner: {
    width: '64px',
    height: '64px',
    border: '4px solid #e9d5ff',
    borderTopColor: '#8b5cf6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  } as React.CSSProperties,
  
  errorContainer: {
    display: 'flex',
    height: '100vh',
    backgroundColor: '#f9fafb',
  } as React.CSSProperties,
  
  errorContent: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
  } as React.CSSProperties,
  
  errorBox: {
    textAlign: 'center' as const,
    maxWidth: '400px',
  } as React.CSSProperties,
  
  errorIcon: {
    width: '64px',
    height: '64px',
    backgroundColor: '#fee2e2',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
  } as React.CSSProperties,
  
  errorTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#111827',
    margin: '0 0 8px 0',
  } as React.CSSProperties,
  
  errorMessage: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 24px 0',
  } as React.CSSProperties,
  
  retryButton: {
    padding: '12px 24px',
    backgroundColor: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  } as React.CSSProperties,
};

export default withOrganization(Worker);