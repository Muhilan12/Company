import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { taskAPI, Organization, OrganizationUser, Task, TaskCreateRequest } from '../../../config/orgtask';
import './TaskManagement.css';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

const TaskManagement: React.FC = () => {
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [organizationUsers, setOrganizationUsers] = useState<OrganizationUser[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [orgLoading, setOrgLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Form states
  const [isCreating, setIsCreating] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [formData, setFormData] = useState<TaskCreateRequest>({
    title: '',
    description: '',
    assigned_to: '',
  });

  // Stats
  const [taskStats, setTaskStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
  });

  // Helper function to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  };

  // Fetch organization details
  const fetchOrganizationDetails = async (orgId: string) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/organizations/${orgId}`,
        { headers: getAuthHeaders() }
      );
      setSelectedOrg(response.data);
    } catch (err: any) {
      console.error('Failed to fetch organization:', err);
      // If fetching by ID fails, try to get from organizations list
      try {
        const orgs = await taskAPI.listOrganizations();
        const foundOrg = orgs.find(org => org.id === orgId);
        if (foundOrg) {
          setSelectedOrg(foundOrg);
        } else {
          setError('Organization not found. Please select a valid organization.');
        }
      } catch (listErr) {
        setError('Failed to load organization data');
      }
    }
  };

  // Load organization data on mount
  useEffect(() => {
    loadOrganizationData();
  }, []);

  // Update task stats
  useEffect(() => {
    const stats = {
      total: tasks.length,
      completed: tasks.filter(t => t.status?.toLowerCase() === 'completed').length,
      pending: tasks.filter(t => t.status?.toLowerCase() === 'pending').length,
      inProgress: tasks.filter(t => t.status?.toLowerCase() === 'in_progress').length,
    };
    setTaskStats(stats);
  }, [tasks]);

  const loadOrganizationData = async () => {
    try {
      setOrgLoading(true);
      setError('');
      
      // Get selected organization ID from localStorage
      const selectedOrgId = localStorage.getItem('selected_organization_id');
      
      if (!selectedOrgId) {
        setError('No organization selected. Please select an organization from the dashboard.');
        setOrgLoading(false);
        return;
      }

      // Fetch organization details
      await fetchOrganizationDetails(selectedOrgId);

      // Load users and tasks in parallel
      setLoading(true);
      const [users, taskList] = await Promise.all([
        taskAPI.listOrganizationUsers(selectedOrgId),
        taskAPI.getCreatedTasks(selectedOrgId),
      ]);
      
      setOrganizationUsers(users);
      setTasks(taskList);
    } catch (err: any) {
      console.error('Failed to load organization data:', err);
      setError(err.response?.data?.detail || 'Failed to load organization data');
    } finally {
      setLoading(false);
      setOrgLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      assigned_to: '',
    });
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedOrgId = localStorage.getItem('selected_organization_id');
    
    if (!selectedOrgId) {
      setError('No organization selected');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      await taskAPI.createTask(selectedOrgId, formData);
      
      // Reload tasks
      await loadOrganizationData();
      
      // Reset form
      setIsCreating(false);
      resetForm();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedOrgId = localStorage.getItem('selected_organization_id');
    
    if (!editingTaskId || !selectedOrgId) return;

    try {
      setLoading(true);
      setError('');
      
      await taskAPI.updateTask(selectedOrgId, editingTaskId, formData);
      
      // Reload tasks
      await loadOrganizationData();
      
      // Reset form
      setEditingTaskId(null);
      resetForm();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setIsCreating(false);
    setFormData({
      title: task.title,
      description: task.description || '',
      assigned_to: task.assigned_to,
    });
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setIsCreating(false);
    resetForm();
  };

  const getUserName = (userId: string) => {
    const user = organizationUsers.find(u => u.user_id === userId);
    return user?.name || user?.email || 'Unknown User';
  };

  const getUserRole = (userId: string) => {
    const user = organizationUsers.find(u => u.user_id === userId);
    return user?.role || 'N/A';
  };

  const getStatusColor = (status: string | undefined) => {
    switch (status?.toLowerCase()) {
      case 'completed': return '#10b981';
      case 'in_progress': return '#3b82f6';
      case 'pending': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const goBackToDashboard = () => {
    window.location.href = '/dashboard';
  };

  // Show loading state while fetching organization
  if (orgLoading) {
    return (
      <div className="task-management">
        <div className="container">
          <div className="loading-state fullscreen">
            <div className="spinner"></div>
            <p>Loading organization...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error if no organization is selected
  if (!selectedOrg) {
    return (
      <div className="task-management">
        <div className="container">
          <div className="page-header">
            <div className="header-content">
              <h1>Task Management</h1>
              <p className="subtitle">Create and manage tasks for your organization</p>
            </div>
          </div>
          
          <div className="section">
            <div className="empty-state">
              <div className="empty-state-icon">🏢</div>
              <h3>No Organization Selected</h3>
              <p>{error || 'Please select an organization from the dashboard to manage tasks.'}</p>
              <button onClick={goBackToDashboard} className="btn btn-primary">
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="task-management">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <h1>Task Management</h1>
            <p className="subtitle">Create and manage tasks for {selectedOrg.name}</p>
          </div>
          
          <div className="selected-org-badge">
            <div className="org-avatar">
              {selectedOrg.name.charAt(0).toUpperCase()}
            </div>
            <div className="org-info">
              <span className="org-name">{selectedOrg.name}</span>
              <span className="org-stats">{tasks.length} tasks</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <span className="alert-icon">⚠️</span>
            <div className="alert-content">
              <strong>Error:</strong> {error}
            </div>
            <button onClick={() => setError('')} className="alert-close">×</button>
          </div>
        )}

        {/* Task Management Section */}
        <div className="task-management-layout">
          {/* Left Sidebar - Stats & Quick Actions */}
          <div className="sidebar">
            <div className="stats-card">
              <h3>Task Overview</h3>
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-value">{taskStats.total}</div>
                  <div className="stat-label">Total Tasks</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value" style={{ color: '#10b981' }}>{taskStats.completed}</div>
                  <div className="stat-label">Completed</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value" style={{ color: '#f59e0b' }}>{taskStats.pending}</div>
                  <div className="stat-label">Pending</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value" style={{ color: '#3b82f6' }}>{taskStats.inProgress}</div>
                  <div className="stat-label">In Progress</div>
                </div>
              </div>
            </div>

            <div className="quick-actions-card">
              <h3>Quick Actions</h3>
              <button
                onClick={() => setIsCreating(true)}
                className="btn btn-primary btn-block"
                disabled={loading || isCreating || !!editingTaskId}
              >
                + Create New Task
              </button>
              <button
                onClick={loadOrganizationData}
                className="btn btn-outline btn-block"
                disabled={loading}
              >
                ↻ Refresh Tasks
              </button>
              <button
                onClick={goBackToDashboard}
                className="btn btn-text btn-block"
              >
                ← Back to Dashboard
              </button>
            </div>

            <div className="users-card">
              <h3>Organization Users</h3>
              <div className="users-list">
                {organizationUsers.length === 0 ? (
                  <p className="no-users">No users in organization</p>
                ) : (
                  organizationUsers.map((user) => (
                    <div key={user.user_id} className="user-item">
                      <div className="user-avatar">
                        {(user.name?.charAt(0) || user.email?.charAt(0) || 'U').toUpperCase()}
                      </div>
                      <div className="user-info">
                        <span className="user-name">{user.name || user.email}</span>
                        <span className="user-role">{user.role}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="main-content">
            {/* Task Form - Create or Edit */}
            {(isCreating || editingTaskId) && (
              <div className="task-form-card">
                <div className="form-header">
                  <h2>{editingTaskId ? 'Edit Task' : 'Create New Task'}</h2>
                  <p className="form-subtitle">
                    {editingTaskId ? 'Update task details' : 'Create a new task and assign it to a team member'}
                  </p>
                </div>
                <form onSubmit={editingTaskId ? handleUpdateTask : handleCreateTask}>
                  <div className="form-group">
                    <label htmlFor="title">Task Title *</label>
                    <input
                      type="text"
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      placeholder="Enter task title"
                      disabled={loading}
                      maxLength={100}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="description">Description *</label>
                    <textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      placeholder="Enter task description"
                      rows={4}
                      disabled={loading}
                      maxLength={500}
                      className="form-textarea"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="assigned_to">Assign To *</label>
                    <select
                      id="assigned_to"
                      value={formData.assigned_to}
                      onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                      required
                      disabled={loading || organizationUsers.length === 0}
                      className="form-select"
                    >
                      <option value="">Select a user...</option>
                      {organizationUsers.map((user) => (
                        <option key={user.user_id} value={user.user_id}>
                          {user.name || user.email} ({user.role})
                        </option>
                      ))}
                    </select>
                    {organizationUsers.length === 0 && (
                      <div className="form-help error">
                        ⚠️ No users found in this organization. Add users before creating tasks.
                      </div>
                    )}
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? (
                        <>
                          <span className="spinner-small"></span>
                          Saving...
                        </>
                      ) : editingTaskId ? 'Update Task' : 'Create Task'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="btn btn-secondary"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Task List */}
            <div className="tasks-section">
              <div className="section-header">
                <div className="section-title">
                  <h2>Tasks</h2>
                  <span className="badge">{tasks.length}</span>
                </div>
                <div className="section-actions">
                  {!isCreating && !editingTaskId && (
                    <button
                      onClick={() => setIsCreating(true)}
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      + New Task
                    </button>
                  )}
                </div>
              </div>

              {loading && tasks.length === 0 ? (
                <div className="loading-state">
                  <div className="spinner"></div>
                  <p>Loading tasks...</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📋</div>
                  <h3>No Tasks Yet</h3>
                  <p>Create your first task to get started.</p>
                  <button
                    onClick={() => setIsCreating(true)}
                    className="btn btn-primary"
                  >
                    Create First Task
                  </button>
                </div>
              ) : (
                <div className="task-grid">
                  {tasks.map((task) => (
                    <div key={task.id} className="task-card">
                      <div className="task-card-header">
                        <div className="task-title-section">
                          <h3 className="task-title">{task.title}</h3>
                          {task.status && (
                            <span 
                              className="task-status"
                              style={{ 
                                backgroundColor: `${getStatusColor(task.status)}20`,
                                color: getStatusColor(task.status),
                                borderColor: getStatusColor(task.status)
                              }}
                            >
                              {task.status.replace('_', ' ')}
                            </span>
                          )}
                        </div>
                        <div className="task-actions">
                          <button
                            onClick={() => handleEditTask(task)}
                            className="btn-icon"
                            title="Edit task"
                            disabled={loading}
                          >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.93-3.25c.081-.286.235-.547.445-.758l8.61-8.61zm1.414 1.06a.25.25 0 00-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 000-.354l-1.086-1.086zM11.189 6.25L9.75 4.81l-6.286 6.287a.25.25 0 00-.064.108l-.558 1.953 1.953-.558a.249.249 0 00.108-.064l6.286-6.286z"/>
                            </svg>
                          </button>
                        </div>
                      </div>
                      
                      <div className="task-description">
                        {task.description || <span className="text-muted">No description</span>}
                      </div>
                      
                      <div className="task-card-footer">
                        <div className="assignee-info">
                          <div className="assignee-avatar">
                            {getUserName(task.assigned_to).charAt(0).toUpperCase()}
                          </div>
                          <div className="assignee-details">
                            <span className="assignee-name">{getUserName(task.assigned_to)}</span>
                            <span className="assignee-role">{getUserRole(task.assigned_to)}</span>
                          </div>
                        </div>
                        
                        <div className="task-meta">
                          <div className="meta-item" title="Created date">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 002 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/>
                            </svg>
                            <span>{new Date(task.created_at).toLocaleDateString()}</span>
                          </div>
                          
                          {task.updated_at && task.updated_at !== task.created_at && (
                            <div className="meta-item" title="Last updated">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M21 10.12h-6.78l2.74-2.82c-2.73-2.7-7.15-2.8-9.88-.1-2.73 2.71-2.73 7.08 0 9.79s7.15 2.71 9.88 0c1.36-1.35 2.04-2.92 2.04-4.9h2c0 1.98-.88 4.55-2.64 6.29-3.51 3.48-9.21 3.48-12.72 0-3.5-3.47-3.53-9.11-.02-12.58s9.14-3.47 12.65 0L21 3v7.12z"/>
                              </svg>
                              <span>{new Date(task.updated_at).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskManagement;