import React, { useState, useEffect } from 'react';
import { dashboardApi, fetchWithAuth } from '../../../config/dashboard';
import { organizationAPI, Organization } from '../../../config/orgapi';
import { 
  Users, 
  ClipboardList, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  User, 
  Zap, 
  RefreshCw,
  AlertCircle,
  BarChart3,
  Activity,
  Building,
  ChevronDown,
  LogOut
} from 'lucide-react';

interface AdminDashboardData {
  total_users: number;
  total_tasks: number;
  tasks_pending: number;
  tasks_completed: number;
}

interface AdminProps {
  organizationId?: string;
}

const Admin: React.FC<AdminProps> = ({ organizationId: initialOrgId }) => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null);
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);

  // Fetch organizations on component mount
  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        console.log('Fetching organizations with initialOrgId:', initialOrgId);
        
        const orgs = await organizationAPI.listOrganizations();
        console.log('Organizations loaded:', orgs.map(o => ({ id: o.id, name: o.name })));
        setOrganizations(orgs);
        
        // Get saved organization from localStorage
        const savedOrgId = localStorage.getItem('selected_organization_id');
        console.log('Saved org from localStorage:', savedOrgId);
        
        let orgToSelect: Organization | null = null;
        
        // Priority 1: initialOrgId from props (highest priority)
        if (initialOrgId) {
          console.log('Looking for initialOrgId:', initialOrgId);
          orgToSelect = orgs.find(org => org.id === initialOrgId) || null;
          if (orgToSelect) {
            console.log('Selected organization from props:', orgToSelect.id, orgToSelect.name);
          }
        }
        
        // Priority 2: Saved organization from localStorage
        if (!orgToSelect && savedOrgId) {
          console.log('Looking for saved org from localStorage:', savedOrgId);
          orgToSelect = orgs.find(org => org.id === savedOrgId) || null;
          if (orgToSelect) {
            console.log('Selected organization from localStorage:', orgToSelect.id, orgToSelect.name);
          }
        }
        
        // Priority 3: First organization as fallback
        if (!orgToSelect && orgs.length > 0) {
          orgToSelect = orgs[0];
          console.log('Selected first organization as fallback:', orgToSelect.id, orgToSelect.name);
        }
        
        setSelectedOrganization(orgToSelect);
        
        // Save selected organization to localStorage
        if (orgToSelect) {
          localStorage.setItem('selected_organization_id', orgToSelect.id);
          console.log('Saved to localStorage:', orgToSelect.id);
        }
      } catch (err: any) {
        console.error('Error fetching organizations:', err);
        setError('Failed to load organizations');
      }
    };

    fetchOrganizations();
  }, [initialOrgId]);


  // In your Admin component
const handleNavigateToUserManagement = () => {
  if (selectedOrganization) {
    // Navigate to user management page with the selected organization
    window.location.href = `/admin/users?orgId=${selectedOrganization.id}`;
    // Or use React Router:
    // navigate(`/admin/users`, { state: { selectedOrganization } });
  }
};


  // Fetch dashboard data when selected organization changes
  useEffect(() => {
    const fetchDashboardData = async () => {
      console.log('Selected organization changed:', selectedOrganization?.id, selectedOrganization?.name);
      
      if (!selectedOrganization) {
        console.log('No organization selected, skipping dashboard fetch');
        setData(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('Fetching dashboard for organization:', selectedOrganization.id);
        
        const token = localStorage.getItem('access_token');
        if (!token) {
          setError('No authentication token found. Please login again.');
          setLoading(false);
          return;
        }

        const result = await fetchWithAuth(
          dashboardApi.getAdminDashboard(selectedOrganization.id)
        );
        console.log('Dashboard data received:', result);
        setData(result);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching admin dashboard:', err);
        
        if (err.response?.status === 403) {
          setError('You do not have permission to view this dashboard.');
        } else if (err.response?.status === 401) {
          setError('Session expired. Please login again.');
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else if (err.message?.includes('Network Error')) {
          setError('Network error. Please check your connection.');
        } else {
          setError(err.message || 'Failed to fetch dashboard data');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [selectedOrganization]);

  const handleOrganizationSelect = (org: Organization) => {
    console.log('Organization selected:', org.id, org.name);
    setSelectedOrganization(org);
    localStorage.setItem('selected_organization_id', org.id);
    setShowOrgDropdown(false);
  };

  // Wave graph component
  const WaveGraph = ({ pendingPercentage, completedPercentage }: { 
    pendingPercentage: number; 
    completedPercentage: number; 
  }) => {
    const width = 400;
    const height = 200;
    const amplitude = 20;
    const frequency = 0.02;
    
    const generateWavePath = (phase: number, color: string) => {
      let path = `M 0 ${height / 2}`;
      for (let x = 0; x <= width; x += 5) {
        const y = height / 2 + amplitude * Math.sin(x * frequency + phase);
        path += ` L ${x} ${y}`;
      }
      path += ` L ${width} ${height} L 0 ${height} Z`;
      
      return (
        <g>
          <defs>
            <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity="0.7" />
              <stop offset="100%" stopColor={color} stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path 
            d={path} 
            fill={`url(#gradient-${color})`}
            stroke={color}
            strokeWidth="2"
            strokeOpacity="0.8"
          />
        </g>
      );
    };

    return (
      <div style={styles.waveGraphContainer}>
        <svg 
          width="100%" 
          height="200" 
          viewBox={`0 0 ${width} ${height}`}
          style={styles.waveGraph}
        >
          {generateWavePath(0, '#f59e0b')}
          {generateWavePath(Math.PI, '#10b981')}
          
          {/* Labels */}
          <text 
            x={width * (pendingPercentage / 100)} 
            y={height / 2 + amplitude} 
            textAnchor="middle"
            style={styles.waveLabel}
          >
            Pending: {pendingPercentage.toFixed(1)}%
          </text>
          <text 
            x={width * (completedPercentage / 100)} 
            y={height / 2 - amplitude} 
            textAnchor="middle"
            style={styles.waveLabel}
          >
            Completed: {completedPercentage.toFixed(1)}%
          </text>
        </svg>
      </div>
    );
  };

  // Organization dropdown component
  const OrganizationDropdown = () => (
    <div style={styles.orgDropdownContainer}>
      <button
        style={styles.orgSelector}
        onClick={() => setShowOrgDropdown(!showOrgDropdown)}
      >
        <div style={styles.orgSelectorContent}>
          <Building size={18} />
          <div style={styles.orgSelectorInfo}>
            <span style={styles.orgSelectorName}>
              {selectedOrganization?.name || 'Select Organization'}
            </span>
            {selectedOrganization && (
              <span style={styles.orgSelectorStatus}>
                {selectedOrganization.status === 'active' ? 'Active' : 'Inactive'}
              </span>
            )}
          </div>
          <ChevronDown size={16} style={{ 
            transform: showOrgDropdown ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s'
          }} />
        </div>
      </button>

      {showOrgDropdown && (
        <div style={styles.orgDropdown}>
          {organizations.length === 0 ? (
            <div style={styles.noOrgsMessage}>
              No organizations found
            </div>
          ) : (
            organizations.map((org) => (
              <button
                key={org.id}
                style={{
                  ...styles.orgOption,
                  ...(selectedOrganization?.id === org.id ? styles.orgOptionSelected : {})
                }}
                onClick={() => handleOrganizationSelect(org)}
              >
                <div style={styles.orgOptionContent}>
                  <div style={styles.orgOptionName}>{org.name}</div>
                  <div style={styles.orgOptionDetails}>
                    <span style={{
                      ...styles.orgStatus,
                      ...(org.status === 'active' ? styles.orgActive : styles.orgInactive)
                    }}>
                      {org.status}
                    </span>
                    <span style={styles.orgMembers}>
                      {org.owner_name}
                    </span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );

  if (loading && !selectedOrganization) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.loaderContent}>
          <Activity style={styles.spinnerIcon} />
          <p style={styles.loaderText}>Loading organizations...</p>
        </div>
      </div>
    );
  }

  if (!selectedOrganization && organizations.length === 0) {
    return (
      <div style={styles.noDataContainer}>
        <Building style={styles.noDataIcon} />
        <h3 style={styles.noDataTitle}>No Organizations Found</h3>
        <p style={styles.noDataMessage}>
          You don't have access to any organizations yet.
        </p>
        
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.loaderContent}>
          <Activity style={styles.spinnerIcon} />
          <p style={styles.loaderText}>Loading admin dashboard...</p>
          <p style={styles.loaderSubtext}>
            for {selectedOrganization?.name}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <AlertCircle style={styles.errorIcon} />
        <h3 style={styles.errorTitle}>Error Loading Dashboard</h3>
        <p style={styles.errorMessage}>{error}</p>
        <div style={styles.errorActions}>
          <button
            style={styles.retryButton}
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
          <button
            style={styles.switchOrgButton}
            onClick={() => setShowOrgDropdown(true)}
          >
            Switch Organization
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={styles.noDataContainer}>
        <BarChart3 style={styles.noDataIcon} />
        <h3 style={styles.noDataTitle}>No Data Available</h3>
        <p style={styles.noDataMessage}>
          No dashboard data found for {selectedOrganization?.name}.
        </p>
        <OrganizationDropdown />
      </div>
    );
  }

  const completionRate = data.total_tasks > 0 
    ? ((data.tasks_completed / data.total_tasks) * 100).toFixed(1) 
    : '0';

  const pendingPercentage = data.total_tasks > 0 
    ? (data.tasks_pending / data.total_tasks) * 100 
    : 0;
  const completedPercentage = data.total_tasks > 0 
    ? (data.tasks_completed / data.total_tasks) * 100 
    : 0;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerRight}>
          
        </div>
      </div>

      <div style={styles.orgInfoCard}>
        <div style={styles.orgInfoContent}>
          <div>
            <h3 style={styles.orgInfoTitle}>{selectedOrganization?.name}</h3>
            <p style={styles.orgInfoDescription}>
              {selectedOrganization?.description || 'No description provided'}
            </p>
            <div style={styles.orgInfoMeta}>
              <span style={styles.orgInfoMetaItem}>
                <Building size={14} />
                Owner: {selectedOrganization?.owner_name}
              </span>
              <span style={{
                ...styles.orgInfoMetaItem,
                ...(selectedOrganization?.status === 'active' 
                  ? styles.orgActiveBadge 
                  : styles.orgInactiveBadge)
              }}>
                {selectedOrganization?.status === 'active' ? '✓ Active' : '● Inactive'}
              </span>
            </div>
          </div>
          <div style={styles.orgInfoStats}>
            <OrganizationDropdown />
          </div>
        </div>
      </div>

      <div style={styles.cardsGrid}>
        <div style={{ ...styles.card, ...styles.cardBlue }}>
          <div style={styles.cardIconContainer}>
            <Users style={styles.cardIcon} />
          </div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.total_users}</h3>
            <p style={styles.cardLabel}>Total Users</p>
            <div style={styles.cardTrend}>
              <span style={styles.trendText}>All organization members</span>
            </div>
          </div>
        </div>

        <div style={{ ...styles.card, ...styles.cardPurple }}>
          <div style={styles.cardIconContainer}>
            <ClipboardList style={styles.cardIcon} />
          </div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.total_tasks}</h3>
            <p style={styles.cardLabel}>Total Tasks</p>
            <div style={styles.cardTrend}>
              <span style={styles.trendText}>All time tasks</span>
            </div>
          </div>
        </div>

        <div style={{ ...styles.card, ...styles.cardOrange }}>
          <div style={styles.cardIconContainer}>
            <Clock style={styles.cardIcon} />
          </div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.tasks_pending}</h3>
            <p style={styles.cardLabel}>Pending Tasks</p>
            <div style={styles.cardTrend}>
              <span style={styles.trendText}>
                {pendingPercentage.toFixed(1)}% of total
              </span>
            </div>
          </div>
        </div>

        <div style={{ ...styles.card, ...styles.cardGreen }}>
          <div style={styles.cardIconContainer}>
            <CheckCircle style={styles.cardIcon} />
          </div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.tasks_completed}</h3>
            <p style={styles.cardLabel}>Completed Tasks</p>
            <div style={styles.cardTrend}>
              <span style={styles.trendText}>
                {completedPercentage.toFixed(1)}% of total
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.chartSection}>
        <div style={styles.chartHeader}>
          <h2 style={styles.chartTitle}>
            <Activity size={20} style={styles.chartTitleIcon} />
            Task Distribution Wave Graph
          </h2>
          <div style={styles.chartStats}>
            <span style={styles.statItem}>
              Pending: <strong>{data.tasks_pending}</strong>
            </span>
            <span style={styles.statItem}>
              Completed: <strong>{data.tasks_completed}</strong>
            </span>
          </div>
        </div>
        
        <WaveGraph 
          pendingPercentage={pendingPercentage}
          completedPercentage={completedPercentage}
        />
        
        <div style={styles.chartLegend}>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, ...styles.barPending }}></div>
            <span>Pending Tasks ({pendingPercentage.toFixed(1)}%)</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, ...styles.barCompleted }}></div>
            <span>Completed Tasks ({completedPercentage.toFixed(1)}%)</span>
          </div>
        </div>
      </div>

      <div style={styles.detailsSection}>
        <h2 style={styles.detailsTitle}>
          <TrendingUp size={20} style={styles.chartTitleIcon} />
          Key Metrics for {selectedOrganization?.name}
        </h2>
        <div style={styles.detailsGrid}>
          <div style={styles.detailCard}>
            <div style={styles.detailIconContainer}>
              <TrendingUp style={styles.detailIcon} />
            </div>
            <div>
              <p style={styles.detailLabel}>Completion Rate</p>
              <p style={styles.detailValue}>{completionRate}%</p>
            </div>
          </div>
          
          <div style={styles.detailCard}>
            <div style={styles.detailIconContainer}>
              <User style={styles.detailIcon} />
            </div>
            <div>
              <p style={styles.detailLabel}>Avg Tasks per User</p>
              <p style={styles.detailValue}>
                {data.total_users > 0 
                  ? (data.total_tasks / data.total_users).toFixed(1)
                  : '0'}
              </p>
            </div>
          </div>
          
          <div style={styles.detailCard}>
            <div style={styles.detailIconContainer}>
              <Zap style={styles.detailIcon} />
            </div>
            <div>
              <p style={styles.detailLabel}>Productivity Score</p>
              <p style={styles.detailValue}>
                {data.total_tasks > 0 
                  ? ((data.tasks_completed / data.total_tasks) * 100).toFixed(0)
                  : '0'}%
              </p>
            </div>
          </div>
          
          <div style={styles.detailCard}>
            <div style={styles.detailIconContainer}>
              <RefreshCw style={styles.detailIcon} />
            </div>
            <div>
              <p style={styles.detailLabel}>Pending Ratio</p>
              <p style={styles.detailValue}>
                {data.total_tasks > 0 
                  ? (data.tasks_pending / data.total_tasks).toFixed(2)
                  : '0'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '24px',
    backgroundColor: '#e5e7eb',
    minHeight: '100vh',
    marginTop:'-30px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    marginBottom: '24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap' as const,
    gap: '16px',
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    position: 'relative',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a202c',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '16px',
    color: '#718096',
    margin: 0,
  },
  orgDropdownContainer: {
    position: 'relative',
    minWidth: '280px',
  },
  orgSelector: {
    width: '100%',
    padding: '12px 16px',
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    '&:hover': {
      borderColor: '#cbd5e0',
      boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
    },
  },
  orgSelectorContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  orgSelectorInfo: {
    flex: 1,
    textAlign: 'left' as const,
  },
  orgSelectorName: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '2px',
  },
  orgSelectorStatus: {
    fontSize: '12px',
    color: '#718096',
  },
  orgDropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    left: 0,
    right: 0,
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    zIndex: 1000,
    maxHeight: '300px',
    overflowY: 'auto',
  },
  orgOption: {
    width: '100%',
    padding: '12px 16px',
    textAlign: 'left' as const,
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid #f1f5f9',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    '&:last-child': {
      borderBottom: 'none',
    },
    '&:hover': {
      backgroundColor: '#f8fafc',
    },
  },
  orgOptionSelected: {
    backgroundColor: '#f1f5f9',
  },
  orgOptionContent: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  orgOptionName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a202c',
  },
  orgOptionDetails: {
    display: 'flex',
    gap: '12px',
    fontSize: '12px',
  },
  orgStatus: {
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600',
  },
  orgActive: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  orgInactive: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  orgMembers: {
    color: '#6b7280',
  },
  noOrgsMessage: {
    padding: '20px',
    textAlign: 'center' as const,
    color: '#6b7280',
    fontSize: '14px',
  },
  orgInfoCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '24px',
    borderLeft: '4px solid #3b82f6',
  },
  orgInfoContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap' as const,
    gap: '20px',
  },
  orgInfoTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a202c',
    margin: '0 0 8px 0',
  },
  orgInfoDescription: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 12px 0',
    maxWidth: '500px',
  },
  orgInfoMeta: {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    flexWrap: 'wrap' as const,
  },
  orgInfoMetaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: '#6b7280',
  },
  orgActiveBadge: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
    padding: '2px 10px',
    borderRadius: '12px',
    fontWeight: '600',
    fontSize: '12px',
  },
  orgInactiveBadge: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '2px 10px',
    borderRadius: '12px',
    fontWeight: '600',
    fontSize: '12px',
  },
  orgInfoStats: {
    display: 'flex',
    gap: '20px',
  },
  orgInfoStat: {
    fontSize: '14px',
    color: '#6b7280',
    '& strong': {
      color: '#3b82f6',
      fontSize: '16px',
    },
  },
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  },
  card: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
    },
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
  cardIconContainer: {
    width: '60px',
    height: '60px',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIcon: {
    color: '#3b82f6',
    width: '28px',
    height: '28px',
  },
  cardContent: {
    flex: 1,
  },
  cardValue: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a202c',
    margin: '0 0 4px 0',
  },
  cardLabel: {
    fontSize: '14px',
    color: '#718096',
    margin: '0 0 8px 0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '600',
  },
  cardTrend: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  trendText: {
    fontSize: '12px',
    color: '#a0aec0',
  },
  chartSection: {
    backgroundColor: 'white',
    padding: '32px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '32px',
  },
  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap' as const,
    gap: '16px',
  },
  chartTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a202c',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  chartTitleIcon: {
    color: '#4f46e5',
  },
  chartStats: {
    display: 'flex',
    gap: '24px',
  },
  statItem: {
    fontSize: '14px',
    color: '#718096',
  },
  waveGraphContainer: {
    width: '100%',
    height: '200px',
    marginBottom: '24px',
    overflow: 'hidden',
  },
  waveGraph: {
    width: '100%',
    height: '100%',
  },
  waveLabel: {
    fontSize: '10px',
    fill: '#4a5568',
    fontWeight: '500',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  chartLegend: {
    display: 'flex',
    gap: '24px',
    marginTop: '16px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#4a5568',
  },
  legendColor: {
    width: '16px',
    height: '16px',
    borderRadius: '4px',
  },
  barPending: {
    backgroundColor: '#f59e0b',
  },
  barCompleted: {
    backgroundColor: '#10b981',
  },
  detailsSection: {
    backgroundColor: 'white',
    padding: '32px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  detailsTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
  },
  detailCard: {
    padding: '20px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    border: '1px solid #e2e8f0',
    transition: 'transform 0.2s',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    },
  } as React.CSSProperties,
  detailIconContainer: {
    width: '48px',
    height: '48px',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailIcon: {
    color: '#3b82f6',
    width: '20px',
    height: '20px',
  },
  detailLabel: {
    fontSize: '14px',
    color: '#718096',
    margin: '0 0 4px 0',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    margin: 0,
  },
  loaderContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '400px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  loaderContent: {
    textAlign: 'center' as const,
  },
  spinnerIcon: {
    width: '48px',
    height: '48px',
    color: '#3b82f6',
    margin: '0 auto 16px',
    animation: 'spin 1s linear infinite',
  },
  loaderText: {
    fontSize: '16px',
    color: '#718096',
    margin: '0 0 4px 0',
  },
  loaderSubtext: {
    fontSize: '14px',
    color: '#a0aec0',
    margin: 0,
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '400px',
    backgroundColor: '#fef2f2',
    borderRadius: '12px',
    padding: '48px',
    textAlign: 'center' as const,
    border: '1px solid #fee2e2',
  },
  errorIcon: {
    width: '48px',
    height: '48px',
    color: '#dc2626',
    marginBottom: '16px',
  },
  errorTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#dc2626',
    margin: '0 0 12px 0',
  },
  errorMessage: {
    fontSize: '16px',
    color: '#57534e',
    margin: '0 0 24px 0',
    maxWidth: '400px',
  },
  errorActions: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap' as const,
    justifyContent: 'center',
  },
  retryButton: {
    padding: '10px 24px',
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#b91c1c',
    },
  },
  switchOrgButton: {
    padding: '10px 24px',
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#e5e7eb',
    },
  },
  noDataContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '400px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    padding: '48px',
    textAlign: 'center' as const,
  },
  noDataIcon: {
    width: '48px',
    height: '48px',
    color: '#4a5568',
    marginBottom: '16px',
  },
  noDataTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#4a5568',
    margin: '0 0 12px 0',
  },
  noDataMessage: {
    fontSize: '16px',
    color: '#718096',
    margin: '0 0 24px 0',
  },
  createOrgButton: {
    padding: '10px 24px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#2563eb',
    },
  },
} as const;

// Add CSS for spinner animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default Admin;