import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  UserPlus, Mail, Shield, Users, X, Check, Clock, 
  Search, Filter, ChevronLeft, ChevronRight, RefreshCw, 
  User, Briefcase, Settings, ArrowLeft, Eye, Trash2, 
  Edit, UserCheck, UserCog, UserMinus, Building, 
  ChevronDown, Check as CheckIcon, MoreVertical, 
  Calendar, Globe, Hash, Crown, Star, ChevronRight as ChevronRightIcon
} from 'lucide-react';

// Types
interface UserInviteRequest {
  name: string;
  email: string;
  role: string;
}

interface OrganizationUser {
  user_id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  joined_at: string;
  organization_id?: string;
  avatar?: string;
  last_active?: string;
}

interface Organization {
  id: string;
  name: string;
  description: string;
  created_at: string;
  member_count?: number;
  plan?: string;
}

interface InviteResponse {
  message: string;
  userId: string;
  name: string;
  role: string;
}

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

class OrganizationUserAPI {
  async inviteUser(
    organizationId: string,
    data: UserInviteRequest
  ): Promise<InviteResponse> {
    const response = await axios.post(
      `${API_BASE_URL}/organization-users/${organizationId}/invite-user`,
      data,
      { headers: getAuthHeaders() }
    );
    return response.data;
  }

  async listOrganizationUsers(organizationId: string): Promise<OrganizationUser[]> {
    const response = await axios.get(
      `${API_BASE_URL}/organization-users/${organizationId}`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  }

  async updateUserStatus(organizationId: string, userId: string, isActive: boolean) {
    const response = await axios.patch(
      `${API_BASE_URL}/organization-users/${organizationId}/users/${userId}/status`,
      { isActive },
      { headers: getAuthHeaders() }
    );
    return response.data;
  }

  async removeUser(organizationId: string, userId: string) {
    const response = await axios.delete(
      `${API_BASE_URL}/organization-users/${organizationId}/users/${userId}`,
      { headers: getAuthHeaders() }
    );
    return response.data;
  }
}

const organizationUserAPI = new OrganizationUserAPI();

const OrganizationUserManagement: React.FC = () => {
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null);
  const [users, setUsers] = useState<OrganizationUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<OrganizationUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [orgLoading, setOrgLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<OrganizationUser | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    role: 'all',
    status: 'all',
    sortBy: 'joined_at',
    sortOrder: 'desc'
  });

  const [inviteData, setInviteData] = useState({
    name: '',
    email: '',
    role: 'worker',
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  // Fetch organization and users
  useEffect(() => {
    const fetchOrganizationAndUsers = async () => {
      try {
        setOrgLoading(true);
        // Get organization ID from localStorage
        const orgId = localStorage.getItem('selected_organization_id');
        
        if (orgId) {
          // Fetch organization details
          const orgResponse = await axios.get(
            `${API_BASE_URL}/organizations/${orgId}`,
            { headers: getAuthHeaders() }
          );
          setSelectedOrganization(orgResponse.data);
          
          // Fetch users for this organization
          const usersResponse = await organizationUserAPI.listOrganizationUsers(orgId);
          setUsers(usersResponse);
          setFilteredUsers(usersResponse);
        }
      } catch (err: any) {
        console.error('Failed to fetch organization or users:', err);
        setError('Failed to load organization data');
      } finally {
        setOrgLoading(false);
      }
    };

    fetchOrganizationAndUsers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [users, searchTerm, filters]);

  const fetchUsers = async () => {
    if (!selectedOrganization) return;
    
    try {
      setLoading(true);
      console.log('Fetching users for organization:', selectedOrganization.id);
      const data = await organizationUserAPI.listOrganizationUsers(selectedOrganization.id);
      setUsers(data);
      setFilteredUsers(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch users');
      setTimeout(() => setError(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...users];
    
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filters.role !== 'all') {
      filtered = filtered.filter(user => user.role === filters.role);
    }
    
    if (filters.status !== 'all') {
      filtered = filtered.filter(user =>
        filters.status === 'active' ? user.isActive : !user.isActive
      );
    }
    
    filtered.sort((a, b) => {
      const order = filters.sortOrder === 'asc' ? 1 : -1;
      if (filters.sortBy === 'joined_at') {
        return (new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime()) * order;
      }
      if (filters.sortBy === 'name') {
        return a.name.localeCompare(b.name) * order;
      }
      return 0;
    });
    
    setFilteredUsers(filtered);
    setCurrentPage(1);
  };

  const handleInviteUser = async () => {
    if (!selectedOrganization) {
      setError('No organization selected');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      const response = await organizationUserAPI.inviteUser(selectedOrganization.id, inviteData);
      setSuccess(`Invitation sent successfully to ${inviteData.email}`);
      setShowInviteModal(false);
      resetForm();
      fetchUsers();
    } catch (err: any) {
      if (err.response?.status === 400 && err.response?.data?.detail === "User with this email already exists") {
        setError('A user with this email already exists');
      } else if (err.response?.status === 403) {
        setError('You do not have permission to invite users');
      } else if (err.response?.status === 404) {
        setError('Organization not found');
      } 
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!selectedOrganization || !window.confirm('Are you sure you want to remove this user from the organization?')) return;
    
    try {
      setLoading(true);
      await organizationUserAPI.removeUser(selectedOrganization.id, userId);
      setUsers(users.filter(user => user.user_id !== userId));
      setFilteredUsers(filteredUsers.filter(user => user.user_id !== userId));
      setSuccess('User removed successfully');
      if (selectedUser?.user_id === userId) {
        setShowPreviewModal(false);
        setSelectedUser(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to remove user');
    } finally {
      setLoading(false);
    }
  };

  const handleUserStatusToggle = async (userId: string, currentStatus: boolean) => {
    if (!selectedOrganization) return;
    
    try {
      setLoading(true);
      await organizationUserAPI.updateUserStatus(selectedOrganization.id, userId, !currentStatus);
      setUsers(users.map(user =>
        user.user_id === userId ? { ...user, isActive: !currentStatus } : user
      ));
      setSuccess(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update user status');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setInviteData({
      name: '',
      email: '',
      role: 'worker',
    });
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return { bg: '#f0f9ff', text: '#0ea5e9', icon: <Crown size={14} /> };
      case 'manager':
        return { bg: '#e0f2fe', text: '#0284c7', icon: <Star size={14} /> };
      case 'worker':
        return { bg: '#fef3c7', text: '#d97706', icon: <User size={14} /> };
      default:
        return { bg: '#f3f4f6', text: '#6b7280', icon: <User size={14} /> };
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive
      ? { bg: '#dcfce7', text: '#166534', dot: '#22c55e' }
      : { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' };
  };

  const getOrganizationIconColor = (orgName: string) => {
    const hash = orgName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colors = [
      { bg: '#eff6ff', text: '#1d4ed8' }, // blue
      { bg: '#f0fdf4', text: '#15803d' }, // green
      { bg: '#faf5ff', text: '#7c3aed' }, // purple
      { bg: '#fffbeb', text: '#d97706' }, // amber
      { bg: '#fdf2f8', text: '#be185d' }  // pink
    ];
    return colors[hash % colors.length];
  };

  // Skeleton loaders
  const UserRowSkeleton = () => (
    <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: '#e5e7eb', borderRadius: '50%', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
          <div style={{ marginLeft: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ width: '100px', height: '16px', backgroundColor: '#e5e7eb', borderRadius: '4px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
            <div style={{ width: '80px', height: '12px', backgroundColor: '#f3f4f6', borderRadius: '4px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
          </div>
        </div>
      </td>
      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
        <div style={{ width: '160px', height: '16px', backgroundColor: '#e5e7eb', borderRadius: '4px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
      </td>
      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
        <div style={{ width: '80px', height: '24px', backgroundColor: '#e5e7eb', borderRadius: '9999px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
      </td>
      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
        <div style={{ width: '60px', height: '24px', backgroundColor: '#e5e7eb', borderRadius: '9999px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
      </td>
      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
        <div style={{ width: '100px', height: '16px', backgroundColor: '#e5e7eb', borderRadius: '4px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
      </td>
      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ width: '32px', height: '32px', backgroundColor: '#e5e7eb', borderRadius: '8px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
          <div style={{ width: '32px', height: '32px', backgroundColor: '#e5e7eb', borderRadius: '8px', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}></div>
        </div>
      </td>
    </tr>
  );

  const statsData = [
    { 
      label: 'Total Users', 
      value: users.length, 
      icon: Users, 
      color: '#3b82f6',
      bgColor: '#eff6ff'
    },
    { 
      label: 'Active', 
      value: users.filter(u => u.isActive).length, 
      icon: UserCheck, 
      color: '#10b981',
      bgColor: '#f0fdf4'
    },
    { 
      label: 'Managers', 
      value: users.filter(u => u.role.toLowerCase() === 'manager').length, 
      icon: UserCog, 
      color: '#8b5cf6',
      bgColor: '#faf5ff'
    },
    { 
      label: 'Workers', 
      value: users.filter(u => u.role.toLowerCase() === 'worker').length, 
      icon: Briefcase, 
      color: '#f59e0b',
      bgColor: '#fffbeb'
    }
  ];

  const containerStyle = {
    minHeight: '100vh',
    
    padding: '24px'
  };

  const cardStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb'
  };

  const buttonPrimaryStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#3b82f6',
    color: 'white',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.2s ease'
  };

  const buttonSecondaryStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: 'white',
    color: '#374151',
    padding: '12px 20px',
    borderRadius: '12px',
    border: '1px solid #d1d5db',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.2s ease'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s ease'
  };

  // Show loading while fetching organization
  if (orgLoading) {
    return (
      <div style={containerStyle}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', border: '3px solid #e5e7eb', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#111827', marginBottom: '8px' }}>
              Loading Organization...
            </h2>
          </div>
        </div>
      </div>
    );
  }

  // Show message if no organization is found
  if (!selectedOrganization) {
    return (
      <div style={containerStyle}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <div style={{ textAlign: 'center' }}>
            <Building size={48} style={{ margin: '0 auto 16px', color: '#6b7280' }} />
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#111827', marginBottom: '8px' }}>
              No Organization Selected
            </h2>
            <p style={{ color: '#6b7280', marginBottom: 0 }}>
              Please select an organization from the dashboard to manage users.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const iconColor = getOrganizationIconColor(selectedOrganization.name);

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: 0 }}>User Management</h1>
            <p style={{ color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>Manage users and permissions for {selectedOrganization.name}</p>
          </div>
        </div>
      </div>

      {/* Selected Organization Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ ...cardStyle, padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: iconColor.bg,
                color: iconColor.text,
                fontSize: '24px',
                fontWeight: 'bold'
              }}>
                {selectedOrganization.name.charAt(0)}
              </div>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#111827', margin: 0 }}>
                  {selectedOrganization.name}
                </h2>
                <p style={{ color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                  Managing users for this organization
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowInviteModal(true)}
              style={{
                ...buttonPrimaryStyle,
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)',
                padding: '10px 20px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)';
                e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(59, 130, 246, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)';
                e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(59, 130, 246, 0.3)';
              }}
            >
              <UserPlus size={18} />
              Invite Member
            </button>
          </div>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            paddingTop: '16px',
            borderTop: '1px solid #f3f4f6'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280' }}>
                <Users size={16} />
                <span style={{ fontSize: '14px' }}>{users.length} users</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280' }}>
                <Calendar size={16} />
                <span style={{ fontSize: '14px' }}>Created {new Date(selectedOrganization.created_at).toLocaleDateString()}</span>
              </div>
            </div>
            <button
              onClick={fetchUsers}
              style={{
                ...buttonSecondaryStyle,
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f9fafb';
                e.currentTarget.style.borderColor = '#9ca3af';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
                e.currentTarget.style.borderColor = '#d1d5db';
              }}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} style={{ ...cardStyle, padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: stat.bgColor }}>
                  <Icon size={20} style={{ color: stat.color }} />
                </div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{stat.value}</div>
              <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div style={{ ...cardStyle, padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search users by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                ...inputStyle,
                paddingLeft: '44px',
                backgroundColor: '#f9fafb'
              }}
              onFocus={(e) => {
                e.currentTarget.style.backgroundColor = 'white';
                e.currentTarget.style.borderColor = '#3b82f6';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.backgroundColor = '#f9fafb';
                e.currentTarget.style.borderColor = '#d1d5db';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            style={{
              ...inputStyle,
              width: 'auto',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="worker">Worker</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            style={{
              ...inputStyle,
              width: 'auto',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Error/Success Messages */}
      {(error || success) && (
        <div style={{ marginBottom: '24px' }}>
          {error && (
            <div style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              padding: '12px 16px',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{error}</span>
              <button 
                onClick={() => setError('')} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}
              >
                <X size={20} />
              </button>
            </div>
          )}
          {success && (
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#16a34a',
              padding: '12px 16px',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{success}</span>
              <button 
                onClick={() => setSuccess('')} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a' }}
              >
                <X size={20} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* User Table */}
      <div style={{ ...cardStyle, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <tr>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '14px', fontWeight: 600, color: '#111827' }}>User</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '14px', fontWeight: 600, color: '#111827' }}>Email</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '14px', fontWeight: 600, color: '#111827' }}>Role</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '14px', fontWeight: 600, color: '#111827' }}>Status</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '14px', fontWeight: 600, color: '#111827' }}>Joined Date</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '14px', fontWeight: 600, color: '#111827' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 ? (
                Array.from({ length: 5 }).map((_, index) => <UserRowSkeleton key={index} />)
              ) : currentUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '48px 24px', textAlign: 'center' }}>
                    <div style={{ color: '#6b7280' }}>
                      <Users size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
                      <div style={{ fontSize: '18px', fontWeight: 500, marginBottom: '8px' }}>No users found</div>
                      <p style={{ color: '#9ca3af', marginBottom: '16px' }}>
                        {searchTerm ? 'Try a different search term' : 'Invite your first team member!'}
                      </p>
                      {!searchTerm && (
                        <button
                          onClick={() => setShowInviteModal(true)}
                          style={{
                            ...buttonPrimaryStyle,
                            display: 'inline-flex',
                            marginTop: '16px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#2563eb';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#3b82f6';
                          }}
                        >
                          <UserPlus size={18} />
                          Invite User
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                currentUsers.map((user) => {
                  const roleColors = getRoleBadgeColor(user.role);
                  const statusColors = getStatusColor(user.isActive);
                  return (
                    <tr key={user.user_id} style={{ transition: 'background-color 0.2s ease' }} onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                    }} onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}>
                      <td style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'middle' }}>
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowPreviewModal(true);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'opacity 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = '0.8';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = '1';
                          }}
                        >
                          <div style={{ position: 'relative' }}>
                            <div style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, #93c5fd 0%, #3b82f6 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 600,
                              color: '#1e40af',
                              fontSize: '14px'
                            }}>
                              {getInitials(user.name)}
                            </div>
                            {user.isActive && (
                              <div style={{
                                position: 'absolute',
                                bottom: '-2px',
                                right: '-2px',
                                width: '12px',
                                height: '12px',
                                backgroundColor: '#22c55e',
                                borderRadius: '50%',
                                border: '2px solid white'
                              }}></div>
                            )}
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, color: '#111827' }}>{user.name}</div>
                            <div style={{ fontSize: '12px', color: '#6b7280' }}>ID: {user.user_id.slice(0, 8)}...</div>
                          </div>
                        </button>
                      </td>
                      <td style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'middle', color: '#374151' }}>{user.email}</td>
                      <td style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'middle' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            borderRadius: '9999px',
                            fontSize: '12px',
                            fontWeight: 500,
                            backgroundColor: roleColors.bg,
                            color: roleColors.text
                          }}
                        >
                          {roleColors.icon}
                          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                        </span>
                      </td>
                      <td style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'middle' }}>
                        <button
                          onClick={() => handleUserStatusToggle(user.user_id, user.isActive)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            borderRadius: '9999px',
                            fontSize: '12px',
                            fontWeight: 500,
                            backgroundColor: statusColors.bg,
                            color: statusColors.text,
                            border: 'none',
                            cursor: 'pointer',
                            transition: 'opacity 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = '0.8';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = '1';
                          }}
                        >
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: statusColors.dot }}></div>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'middle', color: '#374151' }}>
                        {new Date(user.joined_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                      <td style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', verticalAlign: 'middle' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowPreviewModal(true);
                            }}
                            style={{
                              padding: '8px',
                              color: '#6b7280',
                              borderRadius: '8px',
                              border: 'none',
                              background: 'transparent',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                            title="View details"
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = '#3b82f6';
                              e.currentTarget.style.backgroundColor = '#eff6ff';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = '#6b7280';
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.user_id)}
                            style={{
                              padding: '8px',
                              color: '#6b7280',
                              borderRadius: '8px',
                              border: 'none',
                              background: 'transparent',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                            title="Remove user"
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = '#dc2626';
                              e.currentTarget.style.backgroundColor = '#fef2f2';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = '#6b7280';
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {currentUsers.length > 0 && (
          <div style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              Showing <span style={{ fontWeight: 500 }}>{startIndex + 1}</span> to{' '}
              <span style={{ fontWeight: 500 }}>{Math.min(endIndex, filteredUsers.length)}</span> of{' '}
              <span style={{ fontWeight: 500 }}>{filteredUsers.length}</span> users
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  backgroundColor: 'white',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  opacity: currentPage === 1 ? 0.5 : 1,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.backgroundColor = 'white';
                  }
                }}
              >
                <ChevronLeft size={18} />
              </button>
              <span style={{ padding: '0 16px', fontSize: '14px', color: '#374151' }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  backgroundColor: 'white',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  opacity: currentPage === totalPages ? 0.5 : 1,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.backgroundColor = 'white';
                  }
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Invite User Modal */}
      {showInviteModal && selectedOrganization && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          zIndex: 50
        }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', width: '100%', maxWidth: '480px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', margin: 0 }}>Invite User</h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                    Send invitation to join {selectedOrganization.name}
                  </p>
                </div>
                <button
                  onClick={() => setShowInviteModal(false)}
                  style={{
                    padding: '8px',
                    color: '#6b7280',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#374151';
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#6b7280';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>Full Name *</label>
                <input
                  type="text"
                  value={inviteData.name}
                  onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                  placeholder="John Doe"
                  style={inputStyle}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>Email Address *</label>
                <input
                  type="email"
                  value={inviteData.email}
                  onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                  placeholder="john.doe@example.com"
                  style={inputStyle}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>Role *</label>
                <select
                  value={inviteData.role}
                  onChange={(e) => setInviteData({ ...inviteData, role: e.target.value })}
                  style={{
                    ...inputStyle,
                    cursor: 'pointer',
                    backgroundColor: 'white'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <option value="worker">Worker</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
                <div style={{ marginTop: '8px', fontSize: '14px', color: '#6b7280' }}>
                  {inviteData.role === 'admin' && 'Admins have full access to all features'}
                  {inviteData.role === 'manager' && 'Managers can oversee teams and projects'}
                  {inviteData.role === 'worker' && 'Workers have access to assigned tasks'}
                </div>
              </div>
              <div style={{ backgroundColor: '#eff6ff', border: '1px solid #93c5fd', borderRadius: '12px', padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1d4ed8', marginBottom: '8px' }}>
                  <Mail size={16} />
                  <span style={{ fontWeight: 500 }}>Invitation Email</span>
                </div>
                <p style={{ fontSize: '14px', color: '#1e40af', margin: 0 }}>
                  An invitation email with a temporary password will be sent. The user will be required to set a new password on first login.
                </p>
              </div>
            </div>
            <div style={{ padding: '24px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowInviteModal(false)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '12px',
                  backgroundColor: 'white',
                  color: '#374151',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                  e.currentTarget.style.borderColor = '#9ca3af';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                  e.currentTarget.style.borderColor = '#d1d5db';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleInviteUser}
                disabled={loading || !inviteData.name || !inviteData.email}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: loading || !inviteData.name || !inviteData.email ? 'not-allowed' : 'pointer',
                  opacity: loading || !inviteData.name || !inviteData.email ? 0.5 : 1,
                  fontSize: '14px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  if (!loading && inviteData.name && inviteData.email) {
                    e.currentTarget.style.backgroundColor = '#2563eb';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading && inviteData.name && inviteData.email) {
                    e.currentTarget.style.backgroundColor = '#3b82f6';
                  }
                }}
              >
                {loading ? (
                  <>
                    <div style={{ width: '16px', height: '16px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <UserPlus size={18} />
                    Send Invite
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Preview Modal */}
      {showPreviewModal && selectedUser && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          zIndex: 50
        }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', width: '100%', maxWidth: '480px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #93c5fd 0%, #3b82f6 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    color: '#1e40af',
                    fontSize: '18px'
                  }}>
                    {getInitials(selectedUser.name)}
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 600, color: '#111827', margin: 0 }}>{selectedUser.name}</h3>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>{selectedUser.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  style={{
                    padding: '8px',
                    color: '#6b7280',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#374151';
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#6b7280';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '14px', color: '#6b7280' }}>Role</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 500,
                        backgroundColor: getRoleBadgeColor(selectedUser.role).bg,
                        color: getRoleBadgeColor(selectedUser.role).text
                      }}
                    >
                      {getRoleBadgeColor(selectedUser.role).icon}
                      {selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '14px', color: '#6b7280' }}>Status</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 500,
                        backgroundColor: getStatusColor(selectedUser.isActive).bg,
                        color: getStatusColor(selectedUser.isActive).text
                      }}
                    >
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: getStatusColor(selectedUser.isActive).dot
                        }}
                      ></div>
                      {selectedUser.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '14px', color: '#6b7280' }}>Joined Date</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#111827' }}>
                  <Calendar size={16} />
                  {new Date(selectedUser.joined_at).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>
              <div style={{ backgroundColor: '#f9fafb', borderRadius: '12px', padding: '16px' }}>
                <h4 style={{ fontWeight: 500, color: '#111827', marginBottom: '8px' }}>User Information</h4>
                <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                  This user has {selectedUser.isActive ? 'active' : 'inactive'} access to {selectedOrganization?.name}.
                  {selectedUser.role === 'admin' && ' They have full administrative privileges.'}
                  {selectedUser.role === 'manager' && ' They can manage teams and projects.'}
                  {selectedUser.role === 'worker' && ' They have access to assigned tasks and projects.'}
                </p>
              </div>
            </div>
            <div style={{ padding: '24px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
              <button
                onClick={() => {
                  handleUserStatusToggle(selectedUser.user_id, selectedUser.isActive);
                  setShowPreviewModal(false);
                }}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  backgroundColor: '#f59e0b',
                  color: 'white',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#d97706';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f59e0b';
                }}
              >
                {selectedUser.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => {
                  handleDeleteUser(selectedUser.user_id);
                  setShowPreviewModal(false);
                }}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#b91c1c';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#dc2626';
                }}
              >
                <Trash2 size={18} />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default OrganizationUserManagement;