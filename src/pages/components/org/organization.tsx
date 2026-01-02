import React, { useState, useEffect } from 'react';
import { organizationAPI, Organization, CreateOrganizationData, UpdateOrganizationData } from '../../../config/orgapi';
import { Upload, Edit2, Trash2, Plus, Building2, X, ArrowLeft, Users, Calendar, Globe, CheckCircle, XCircle, ChevronRight, ExternalLink, Image as ImageIcon } from 'lucide-react';

const OrganizationManagement = () => {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailView, setShowDetailView] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'inactive',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [activeAction, setActiveAction] = useState<'none' | 'edit' | 'delete'>('none');

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const data = await organizationAPI.listOrganizations();
      setOrganizations(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch organizations');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateOrganization = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data: CreateOrganizationData = {
        name: formData.name,
        description: formData.description,
        file: logoFile || undefined,
      };

      await organizationAPI.createOrganization(data);
      setSuccess('Organization created successfully!');
      setShowCreateModal(false);
      resetForm();
      fetchOrganizations();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create organization');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrganization = async () => {
    if (!selectedOrg) return;

    try {
      setLoading(true);
      setError('');

      const data: UpdateOrganizationData = {
        name: formData.name || undefined,
        description: formData.description || undefined,
        status: formData.status,
        file: logoFile || undefined,
      };

      await organizationAPI.updateOrganization(selectedOrg.id, data);
      setSuccess('Organization updated successfully!');
      setActiveAction('none');
      resetForm();
      fetchOrganizations();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update organization');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrganization = async () => {
    if (!selectedOrg) return;

    try {
      setLoading(true);
      setError('');
      await organizationAPI.deleteOrganization(selectedOrg.id);
      setSuccess('Organization deleted successfully!');
      setActiveAction('none');
      setSelectedOrg(null);
      fetchOrganizations();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete organization');
    } finally {
      setLoading(false);
    }
  };

  const openEditPanel = (org: Organization) => {
    setSelectedOrg(org);
    setFormData({
      name: org.name,
      description: org.description || '',
      status: org.status,
    });
    setPreviewUrl(org.logo_url || '');
    setActiveAction('edit');
  };

  const openDeletePanel = (org: Organization) => {
    setSelectedOrg(org);
    setActiveAction('delete');
  };

  const openDetailView = (org: Organization) => {
    setSelectedOrg(org);
    setShowDetailView(true);
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', status: 'active' });
    setLogoFile(null);
    setPreviewUrl('');
  };

  const closeAllModals = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setShowDeleteModal(false);
    setShowDetailView(false);
    setActiveAction('none');
    setSelectedOrg(null);
    resetForm();
  };

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBackground}></div>
        <div style={styles.headerContent}>
          {showDetailView ? (
            <button
              onClick={() => setShowDetailView(false)}
              style={styles.backButton}
            >
              <ArrowLeft size={20} />
              <span>Back to Organizations</span>
            </button>
          ) : null}
          
          <div style={styles.headerMain}>
            
            <div>


              <h1 style={styles.title}>Organizations</h1>
              <p style={styles.subtitle}>Manage your organizations and teams</p>
            </div>
            {!showDetailView && (
              <button
                onClick={() => setShowCreateModal(true)}
                style={styles.createButton}
              >
                <Plus size={20} />
                Create Organization
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div style={styles.errorContainer}>
          <div style={styles.errorMessage}>
            <XCircle style={styles.errorIcon} />
            <span>{error}</span>
          </div>
        </div>
      )}
      
      {success && (
        <div style={styles.successContainer}>
          <div style={styles.successMessage}>
            <CheckCircle style={styles.successIcon} />
            <span>{success}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      {showDetailView && selectedOrg ? (
        <div style={styles.detailContainer}>
          <div style={styles.detailCard}>
            {/* Organization Header */}
            <div style={styles.detailHeader}>
              <div style={styles.detailHeaderContent}>
                <div style={styles.logoContainer}>
                  {selectedOrg.logo_url ? (
                    <div style={styles.logoWrapper}>
                      <img 
                        src={selectedOrg.logo_url} 
                        alt={selectedOrg.name}
                        style={styles.detailLogo}
                      />
                    </div>
                  ) : (
                    <div style={styles.placeholderLogo}>
                      <Building2 size={48} />
                    </div>
                  )}
                  <div style={selectedOrg.status === 'active' ? styles.activeBadge : styles.inactiveBadge}>
                    {selectedOrg.status}
                  </div>
                </div>
                
                <div style={styles.detailInfo}>
                  <h2 style={styles.detailName}>{selectedOrg.name}</h2>
                  <p style={styles.detailDescription}>
                    {selectedOrg.description || 'No description provided'}
                  </p>
                  <div style={styles.detailMeta}>
                    <div style={styles.metaItem}>
                      <Users size={18} />
                      <span style={styles.metaLabel}>Owner:</span>
                      <span>{selectedOrg.owner_name}</span>
                    </div>
                    <div style={styles.metaItem}>
                      <Calendar size={18} />
                      <span style={styles.metaLabel}>Created:</span>
                      <span>{new Date(selectedOrg.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={styles.actionBar}>
              <div style={styles.actionButtons}>
                <button
                  onClick={() => openEditPanel(selectedOrg)}
                  style={styles.editButton}
                >
                  <Edit2 size={18} />
                  Edit Organization
                </button>
                <button
                  onClick={() => openDeletePanel(selectedOrg)}
                  style={styles.deleteButtonSecondary}
                >
                  <Trash2 size={18} />
                  Delete Organization
                </button>
              </div>
            </div>

                      </div>
        </div>
      ) : (
        <>
          {/* Loading State */}
          {loading && organizations.length === 0 ? (
            <div style={styles.loadingContainer}>
              <div className="loader" style={styles.loader}></div>
              <p style={styles.loadingText}>Loading organizations...</p>
            </div>
          ) : organizations.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>
                <Building2 size={80} />
              </div>
              <h3 style={styles.emptyTitle}>No organizations yet</h3>
              <p style={styles.emptyDescription}>
                Get started by creating your first organization to manage teams and projects.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                style={styles.emptyButton}
              >
                <Plus size={20} />
                Create Your First Organization
              </button>
            </div>
          ) : (
            <div style={styles.gridContainer}>
              {organizations.map((org) => (
                <div
                  key={org.id}
                  onClick={() => openDetailView(org)}
                  style={styles.card}
                >
                  <div style={styles.cardContent}>
                    <div style={styles.cardHeader}>
                      <div style={styles.cardLogoContainer}>
                        {org.logo_url ? (
                          <div style={styles.cardLogoWrapper}>
                            <img 
                              src={org.logo_url} 
                              alt={org.name}
                              style={styles.cardLogo}
                            />
                          </div>
                        ) : (
                          <div style={styles.cardPlaceholderLogo}>
                            <Building2 size={28} />
                          </div>
                        )}
                      </div>
                      <div style={org.status === 'active' ? styles.activeStatus : styles.inactiveStatus}>
                        {org.status}
                      </div>
                    </div>
                    
                    <h3 style={styles.cardTitle}>{org.name}</h3>
                    
                    <p style={styles.cardDescription}>
                      {org.description || 'No description provided'}
                    </p>
                    
                    <div style={styles.cardMeta}>
                      <div style={styles.cardMetaItem}>
                        <Users size={16} />
                        <span style={styles.metaLabel}>Owner:</span>
                        <span style={styles.metaValue}>{org.owner_name}</span>
                      </div>
                      <div style={styles.cardMetaItem}>
                        <Calendar size={16} />
                        <span>{new Date(org.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div style={styles.cardFooter}>
                      <span style={styles.viewDetails}>View Details</span>
                      <ChevronRight size={20} style={styles.chevron} />
                    </div>
                  </div>
                  
                  {/* Quick Action Buttons */}
                  <div style={styles.cardActions}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditPanel(org);
                      }}
                      style={styles.cardEditButton}
                    >
                      <Edit2 size={16} />
                      Edit
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDeletePanel(org);
                      }}
                      style={styles.cardDeleteButton}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Create Organization</h2>
              <button 
                onClick={closeAllModals}
                style={styles.closeButton}
              >
                <X size={24} />
              </button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Organization Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={styles.input}
                  placeholder="Enter organization name"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={styles.textarea}
                  rows={3}
                  placeholder="Describe your organization"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Logo</label>
                <div style={styles.fileUploadContainer}>
                  <label style={styles.fileUploadButton}>
                    <Upload size={20} />
                    Choose File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      style={styles.fileInput}
                    />
                  </label>
                  {previewUrl && (
                    <div style={styles.previewContainer}>
                      <img src={previewUrl} alt="Preview" style={styles.previewImage} />
                      <button
                        onClick={() => {
                          setPreviewUrl('');
                          setLogoFile(null);
                        }}
                        style={styles.removePreviewButton}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div style={styles.modalActions}>
                <button
                  onClick={closeAllModals}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateOrganization}
                  disabled={loading || !formData.name}
                  style={loading || !formData.name ? styles.createButtonDisabled : styles.createButtonPrimary}
                >
                  {loading ? (
                    <span style={styles.loadingButtonContent}>
                      <div style={styles.spinner}></div>
                      Creating...
                    </span>
                  ) : 'Create Organization'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Panel */}
      {activeAction === 'edit' && selectedOrg && (
        <div style={styles.sidePanelOverlay}>
          <div style={styles.sidePanel}>
            <div style={styles.sidePanelHeader}>
              <h2 style={styles.sidePanelTitle}>Edit Organization</h2>
              <button 
                onClick={() => setActiveAction('none')}
                style={styles.closeButton}
              >
                <X size={24} />
              </button>
            </div>

            <div style={styles.sidePanelBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Organization Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={styles.textarea}
                  rows={3}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })
                  }
                  style={styles.select}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Logo</label>
                <div style={styles.fileUploadContainer}>
                  <label style={styles.fileUploadButton}>
                    <Upload size={20} />
                    Change Logo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      style={styles.fileInput}
                    />
                  </label>
                  {previewUrl && (
                    <div style={styles.previewContainer}>
                      <img src={previewUrl} alt="Preview" style={styles.previewImage} />
                      <button
                        onClick={() => {
                          setPreviewUrl(selectedOrg.logo_url || '');
                          setLogoFile(null);
                        }}
                        style={styles.removePreviewButton}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div style={styles.sidePanelActions}>
                <button
                  onClick={() => setActiveAction('none')}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateOrganization}
                  disabled={loading}
                  style={loading ? styles.updateButtonDisabled : styles.updateButton}
                >
                  {loading ? (
                    <span style={styles.loadingButtonContent}>
                      <div style={styles.spinner}></div>
                      Updating...
                    </span>
                  ) : 'Update Organization'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Panel */}
      {activeAction === 'delete' && selectedOrg && (
        <div style={styles.sidePanelOverlay}>
          <div style={styles.sidePanel}>
            <div style={styles.deleteHeader}>
              <div style={styles.deleteIconContainer}>
                <Trash2 size={24} />
              </div>
              <h2 style={styles.deleteTitle}>Delete Organization</h2>
              <button 
                onClick={() => setActiveAction('none')}
                style={styles.closeButton}
              >
                <X size={24} />
              </button>
            </div>

            <div style={styles.deleteBody}>
              <p style={styles.deleteMessage}>
                Are you sure you want to delete <span style={styles.deleteOrgName}>{selectedOrg.name}</span>?
              </p>
              <div style={styles.warningBox}>
                <p style={styles.warningText}>
                  ⚠️ This action cannot be undone. All data associated with this organization will be permanently removed.
                </p>
              </div>

              <div style={styles.deleteActions}>
                <button
                  onClick={() => setActiveAction('none')}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteOrganization}
                  disabled={loading}
                  style={loading ? styles.deleteButtonDisabled : styles.deleteButtonPrimary}
                >
                  {loading ? (
                    <span style={styles.loadingButtonContent}>
                      <div style={styles.spinner}></div>
                      Deleting...
                    </span>
                  ) : 'Delete Organization'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    
    padding: '16px',
  },
  header: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '256px',
    height: '256px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '50%',
    transform: 'translateY(-128px) translateX(128px)',
  },
  headerContent: {
    position: 'relative',
    zIndex: 10,
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'rgba(255, 255, 255, 0.9)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    marginBottom: '16px',
    transition: 'all 0.2s ease',
    fontSize: '14px',
    fontWeight: 500,
  },
  headerMain: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: '32px',
    fontWeight: 700,
    color: '#ffffff',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '18px',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  createButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#ffffff',
    color: '#4f46e5',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s ease',
    marginTop: '16px',
  },
  errorContainer: {
    marginBottom: '24px',
    animation: 'fadeIn 0.3s ease-out',
  },
  errorMessage: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderLeft: '4px solid #ef4444',
    color: '#dc2626',
    padding: '16px',
    borderRadius: '0 8px 8px 0',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  errorIcon: {
    marginRight: '12px',
  },
  successContainer: {
    marginBottom: '24px',
    animation: 'fadeIn 0.3s ease-out',
  },
  successMessage: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderLeft: '4px solid #10b981',
    color: '#059669',
    padding: '16px',
    borderRadius: '0 8px 8px 0',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  successIcon: {
    marginRight: '12px',
  },
  detailContainer: {
    animation: 'slideUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  detailCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    overflow: 'hidden',
  },
  detailHeader: {
    background: 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
    padding: '32px',
  },
  detailHeaderContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '24px',
  },
  logoContainer: {
    position: 'relative',
  },
  logoWrapper: {
    width: '96px',
    height: '96px',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    border: '4px solid #ffffff',
  },
  detailLogo: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholderLogo: {
    width: '96px',
    height: '96px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    border: '4px solid #ffffff',
  },
  activeBadge: {
    position: 'absolute',
    bottom: '-8px',
    right: '-8px',
    padding: '4px 12px',
    borderRadius: '9999px',
    backgroundColor: '#10b981',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: 600,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  inactiveBadge: {
    position: 'absolute',
    bottom: '-8px',
    right: '-8px',
    padding: '4px 12px',
    borderRadius: '9999px',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: 600,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  detailInfo: {
    flex: 1,
  },
  detailName: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#1f2937',
    marginBottom: '8px',
  },
  detailDescription: {
    fontSize: '18px',
    color: '#6b7280',
    marginBottom: '16px',
  },
  detailMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '16px',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#6b7280',
    fontSize: '14px',
  },
  metaLabel: {
    fontWeight: 500,
    marginRight: '4px',
  },
  actionBar: {
    padding: '16px 32px',
    borderBottom: '1px solid #e5e7eb',
  },
  actionButtons: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
  },
  editButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 500,
    transition: 'all 0.2s ease',
  },
  deleteButtonSecondary: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 500,
    transition: 'all 0.2s ease',
  },
  statsSection: {
    padding: '32px',
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1f2937',
    marginBottom: '24px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '24px',
  },
  statCard: {
    padding: '24px',
    borderRadius: '12px',
    transition: 'transform 0.2s ease',
  },
  statHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },
  statIcon: {
    fontSize: '24px',
  },
  statNumber: {
    fontSize: '32px',
    fontWeight: 700,
  },
  statTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#1f2937',
    marginBottom: '4px',
  },
  statDescription: {
    fontSize: '14px',
    color: '#6b7280',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 0',
  },
  loader: {
    width: '44.8px',
    height: '44.8px',
    color: '#4f46e5',
    position: 'relative',
    background: 'radial-gradient(11.2px, currentColor 94%, transparent)',
    marginBottom: '24px',
  },
  loadingText: {
    fontSize: '18px',
    color: '#6b7280',
    fontWeight: 500,
  },
  emptyState: {
    textAlign: 'center',
    padding: '64px 16px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  },
  emptyIcon: {
    animation: 'bounce 1s infinite',
    marginBottom: '24px',
  },
  emptyTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1f2937',
    marginBottom: '12px',
  },
  emptyDescription: {
    fontSize: '16px',
    color: '#6b7280',
    maxWidth: '400px',
    margin: '0 auto 24px',
  },
  emptyButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '12px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    color: '#ffffff',
    padding: '16px 32px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s ease',
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '24px',
    animation: 'fadeIn 0.3s ease-out',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  cardContent: {
    padding: '24px',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '20px',
  },
  cardLogoContainer: {
    position: 'relative',
  },
  cardLogoWrapper: {
    width: '64px',
    height: '64px',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  cardLogo: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.3s ease',
  },
  cardPlaceholderLogo: {
    width: '64px',
    height: '64px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  activeStatus: {
    padding: '4px 12px',
    borderRadius: '9999px',
    backgroundColor: '#d1fae5',
    color: '#065f46',
    fontSize: '12px',
    fontWeight: 600,
  },
  inactiveStatus: {
    padding: '4px 12px',
    borderRadius: '9999px',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    fontSize: '12px',
    fontWeight: 600,
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#1f2937',
    marginBottom: '12px',
    transition: 'color 0.2s ease',
  },
  cardDescription: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '20px',
    lineHeight: '1.5',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  cardMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '20px',
  },
  cardMetaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#6b7280',
  },
  metaValue: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '16px',
    borderTop: '1px solid #f3f4f6',
  },
  viewDetails: {
    fontSize: '14px',
    color: '#6b7280',
    transition: 'color 0.2s ease',
  },
  chevron: {
    color: '#9ca3af',
    transition: 'all 0.2s ease',
  },
  cardActions: {
    padding: '16px 24px',
    backgroundColor: '#f9fafb',
    borderTop: '1px solid #e5e7eb',
    opacity: 0,
    transition: 'opacity 0.3s ease',
    display: 'flex',
    gap: '8px',
  },
  cardEditButton: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#e0e7ff',
    color: '#4f46e5',
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '14px',
    transition: 'background-color 0.2s ease',
  },
  cardDeleteButton: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '14px',
    transition: 'background-color 0.2s ease',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    zIndex: 50,
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    maxWidth: '448px',
    width: '100%',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    animation: 'modalSlideUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e5e7eb',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1f2937',
  },
  closeButton: {
    color: '#6b7280',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  modalBody: {
    padding: '24px',
  },
  formGroup: {
    marginBottom: '24px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 600,
    color: '#374151',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    fontSize: '14px',
    transition: 'all 0.2s ease',
  },
  textarea: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    resize: 'vertical',
  },
  fileUploadContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  fileUploadButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#f3f4f6',
    padding: '12px 20px',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '14px',
    transition: 'background-color 0.2s ease',
  },
  fileInput: {
    display: 'none',
  },
  previewContainer: {
    position: 'relative',
  },
  previewImage: {
    width: '64px',
    height: '64px',
    borderRadius: '12px',
    objectFit: 'cover',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  removePreviewButton: {
    position: 'absolute',
    top: '-8px',
    right: '-8px',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    paddingTop: '16px',
  },
  cancelButton: {
    flex: 1,
    padding: '12px 24px',
    border: '2px solid #d1d5db',
    borderRadius: '12px',
    color: '#374151',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '14px',
    transition: 'all 0.2s ease',
  },
  createButtonPrimary: {
    flex: 1,
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '14px',
    transition: 'all 0.2s ease',
  },
  createButtonDisabled: {
    flex: 1,
    background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'not-allowed',
    fontWeight: 600,
    fontSize: '14px',
    opacity: 0.5,
  },
  loadingButtonContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  spinner: {
    width: '20px',
    height: '20px',
    border: '2px solid #ffffff',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  sidePanelOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 50,
  },
  sidePanel: {
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: '448px',
    height: '100%',
    overflowY: 'auto',
    animation: 'slideInRight 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  sidePanelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e5e7eb',
  },
  sidePanelTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1f2937',
  },
  sidePanelBody: {
    padding: '24px',
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    backgroundColor: '#ffffff',
  },
  sidePanelActions: {
    display: 'flex',
    gap: '12px',
    paddingTop: '16px',
  },
  updateButton: {
    flex: 1,
    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '14px',
    transition: 'all 0.2s ease',
  },
  updateButtonDisabled: {
    flex: 1,
    background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'not-allowed',
    fontWeight: 600,
    fontSize: '14px',
    opacity: 0.5,
  },
  deleteHeader: {
    padding: '24px',
    borderBottom: '1px solid #fee2e2',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  deleteIconContainer: {
    padding: '8px',
    backgroundColor: '#fee2e2',
    borderRadius: '8px',
    color: '#dc2626',
  },
  deleteTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#dc2626',
    flex: 1,
  },
  deleteBody: {
    padding: '24px',
  },
  deleteMessage: {
    fontSize: '16px',
    color: '#374151',
    marginBottom: '16px',
  },
  deleteOrgName: {
    fontWeight: 700,
    color: '#1f2937',
  },
  warningBox: {
    backgroundColor: '#fef2f2',
    borderLeft: '4px solid #ef4444',
    padding: '16px',
    borderRadius: '0 8px 8px 0',
    marginBottom: '24px',
  },
  warningText: {
    fontSize: '14px',
    color: '#991b1b',
    fontWeight: 500,
  },
  deleteActions: {
    display: 'flex',
    gap: '12px',
  },
  deleteButtonPrimary: {
    flex: 1,
    background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '14px',
    transition: 'all 0.2s ease',
  },
  deleteButtonDisabled: {
    flex: 1,
    background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'not-allowed',
    fontWeight: 600,
    fontSize: '14px',
    opacity: 0.5,
  },
};

// Add CSS animations
const styleSheet = document.styleSheets[0];
styleSheet.insertRule(`
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`, styleSheet.cssRules.length);

styleSheet.insertRule(`
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`, styleSheet.cssRules.length);

styleSheet.insertRule(`
  @keyframes modalSlideUp {
    from {
      opacity: 0;
      transform: translateY(40px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`, styleSheet.cssRules.length);

styleSheet.insertRule(`
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(100%);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
`, styleSheet.cssRules.length);

styleSheet.insertRule(`
  @keyframes bounce {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-10px);
    }
  }
`, styleSheet.cssRules.length);

styleSheet.insertRule(`
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`, styleSheet.cssRules.length);

export default OrganizationManagement;