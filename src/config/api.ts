// api.ts
const BASE_URL = "http://127.0.0.1:8000"; // FastAPI URL

export const API_ENDPOINTS = {
  // Auth endpoints
  REGISTER: `${BASE_URL}/register`,
  LOGIN: `${BASE_URL}/login`,
  ASSIGNED_TASKS: `${BASE_URL}/tasks/assigned`,
  TASKS: `${BASE_URL}/tasks`,
  
  // Organization endpoints
  ORGANIZATIONS: `${BASE_URL}/organizations`,
  ORGANIZATION_DETAIL: (id: string) => `${BASE_URL}/organizations/${id}`,
  
  // Organization User endpoints
  ORGANIZATION_USERS: `${BASE_URL}/organization-users`,
  ORGANIZATION_USERS_INVITE: (orgId: string) => `${BASE_URL}/organization-users/${orgId}/invite-user`,
  ORGANIZATION_USERS_ACCEPT_INVITE: (token: string) => `${BASE_URL}/organization-users/accept-invite/${token}`,
  
  // User endpoints
  USER_DETAIL: (id: string) => `${BASE_URL}/users/${id}`,
  
  // Dashboard endpoints
  ADMIN_DASHBOARD: (organizationId: string) => `${BASE_URL}/dashboard/admin/${organizationId}`,
};

// API function for dashboard
export const getAdminDashboard = async (organizationId: string): Promise<DashboardData> => {
  const token = localStorage.getItem('access_token');
  const response = await fetch(API_ENDPOINTS.ADMIN_DASHBOARD(organizationId), {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch dashboard data');
  }
  
  return response.json();
};

// Dashboard interfaces
export interface DashboardData {
  total_users: number;
  total_tasks: number;
  tasks_pending: number;
  tasks_completed: number;
}

// Alternatively, if you're using axios, here's the axios version:
/*
import axios from 'axios';

// Create axios instance with auth token
const api = axios.create({
  baseURL: BASE_URL,
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getAdminDashboard = async (organizationId: string): Promise<DashboardData> => {
  const response = await api.get(`/dashboard/admin/${organizationId}`);
  return response.data;
};
*/

export default BASE_URL;