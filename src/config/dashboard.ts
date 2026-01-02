// api.ts
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

export const dashboardApi = {
  getAdminDashboard: (organizationId: string) => 
    `${API_BASE_URL}/dashboard/admin/${organizationId}`,
  
  getWorkerDashboard: (organizationId: string) => 
    `${API_BASE_URL}/dashboard/worker/${organizationId}`,
  
  getManagerDashboard: (organizationId: string) => 
    `${API_BASE_URL}/dashboard/manager/${organizationId}`,
};

export const fetchWithAuth = async (url: string) => {
  const token = localStorage.getItem('access_token');
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};


