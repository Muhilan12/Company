// Admin.tsx
import React, { useState, useEffect } from 'react';
import { dashboardApi, fetchWithAuth } from '../../../config/dashboard';

interface AdminDashboardData {
  total_users: number;
  total_tasks: number;
  tasks_pending: number;
  tasks_completed: number;
}

interface AdminProps {
  organizationId: string;
}

const Admin: React.FC<AdminProps> = ({ organizationId }) => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const result = await fetchWithAuth(dashboardApi.getAdminDashboard(organizationId));
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [organizationId]);

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loader}>Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>Error: {error}</div>
      </div>
    );
  }

  if (!data) return null;

  const completionRate = data.total_tasks > 0 
    ? ((data.tasks_completed / data.total_tasks) * 100).toFixed(1) 
    : 0;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <p style={styles.subtitle}>Organization Overview & Statistics</p>
      </div>

      <div style={styles.cardsGrid}>
        <div style={{ ...styles.card, ...styles.cardBlue }}>
          <div style={styles.cardIcon}>👥</div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.total_users}</h3>
            <p style={styles.cardLabel}>Total Users</p>
          </div>
        </div>

        <div style={{ ...styles.card, ...styles.cardPurple }}>
          <div style={styles.cardIcon}>📋</div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.total_tasks}</h3>
            <p style={styles.cardLabel}>Total Tasks</p>
          </div>
        </div>

        <div style={{ ...styles.card, ...styles.cardOrange }}>
          <div style={styles.cardIcon}>⏳</div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.tasks_pending}</h3>
            <p style={styles.cardLabel}>Pending Tasks</p>
          </div>
        </div>

        <div style={{ ...styles.card, ...styles.cardGreen }}>
          <div style={styles.cardIcon}>✅</div>
          <div style={styles.cardContent}>
            <h3 style={styles.cardValue}>{data.tasks_completed}</h3>
            <p style={styles.cardLabel}>Completed Tasks</p>
          </div>
        </div>
      </div>

      <div style={styles.chartSection}>
        <h2 style={styles.chartTitle}>Task Distribution</h2>
        <div style={styles.barChart}>
          <div style={styles.barContainer}>
            <div
              style={{
                ...styles.bar,
                ...styles.barPending,
                width: `${data.total_tasks > 0 ? (data.tasks_pending / data.total_tasks) * 100 : 0}%`,
              }}
            >
              <span style={styles.barLabel}>{data.tasks_pending}</span>
            </div>
          </div>
          <div style={styles.barContainer}>
            <div
              style={{
                ...styles.bar,
                ...styles.barCompleted,
                width: `${data.total_tasks > 0 ? (data.tasks_completed / data.total_tasks) * 100 : 0}%`,
              }}
            >
              <span style={styles.barLabel}>{data.tasks_completed}</span>
            </div>
          </div>
        </div>
        <div style={styles.chartLegend}>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, ...styles.barPending }}></div>
            <span>Pending</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, ...styles.barCompleted }}></div>
            <span>Completed</span>
          </div>
        </div>
      </div>

      <div style={styles.detailsSection}>
        <h2 style={styles.detailsTitle}>Key Metrics</h2>
        <div style={styles.detailsGrid}>
          <div style={styles.detailCard}>
            <p style={styles.detailLabel}>Completion Rate</p>
            <p style={styles.detailValue}>{completionRate}%</p>
          </div>
          <div style={styles.detailCard}>
            <p style={styles.detailLabel}>Avg Tasks per User</p>
            <p style={styles.detailValue}>
              {data.total_users > 0 ? (data.total_tasks / data.total_users).toFixed(1) : 0}
            </p>
          </div>
          <div style={styles.detailCard}>
            <p style={styles.detailLabel}>Active Organization</p>
            <p style={styles.detailValue}>✓ Online</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '24px',
    backgroundColor: '#f5f7fa',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    marginBottom: '32px',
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
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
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
  } as React.CSSProperties,
  cardBlue: {
    borderLeft: '4px solid #3b82f6',
  },
  cardPurple: {
    borderLeft: '4px solid #8b5cf6',
  },
  cardOrange: {
    borderLeft: '4px solid #f59e0b',
  },
  cardGreen: {
    borderLeft: '4px solid #10b981',
  },
  cardIcon: {
    fontSize: '36px',
  },
  cardContent: {
    flex: 1,
  },
  cardValue: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1a202c',
    margin: '0 0 4px 0',
  },
  cardLabel: {
    fontSize: '14px',
    color: '#718096',
    margin: 0,
  },
  chartSection: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '32px',
  },
  chartTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '24px',
  },
  barChart: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
    marginBottom: '16px',
  },
  barContainer: {
    width: '100%',
  },
  bar: {
    height: '40px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: '12px',
    transition: 'width 0.5s ease',
    minWidth: '60px',
  } as React.CSSProperties,
  barPending: {
    backgroundColor: '#fbbf24',
  },
  barCompleted: {
    backgroundColor: '#34d399',
  },
  barLabel: {
    color: 'white',
    fontWeight: '600',
    fontSize: '14px',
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
  detailsSection: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  detailsTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '20px',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
  },
  detailCard: {
    padding: '16px',
    backgroundColor: '#f7fafc',
    borderRadius: '8px',
    borderLeft: '3px solid #3b82f6',
  },
  detailLabel: {
    fontSize: '14px',
    color: '#718096',
    margin: '0 0 8px 0',
  },
  detailValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    margin: 0,
  },
  loader: {
    textAlign: 'center' as const,
    padding: '48px',
    fontSize: '18px',
    color: '#718096',
  },
  error: {
    textAlign: 'center' as const,
    padding: '48px',
    fontSize: '18px',
    color: '#ef4444',
  },
};

export default Admin;