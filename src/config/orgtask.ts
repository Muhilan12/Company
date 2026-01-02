// config/orgtask.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export interface Organization {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  logo_url?: string;
  status: 'active' | 'inactive';
  created_by: string;
  owner_name: string;
}

export interface OrganizationUser {
  user_id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  joined_at: string;
  organization_id?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  assigned_to: string;
  created_by: string;
  organization_id: string;
  created_at: string;
  updated_at?: string;
  status?: string;
}

export interface TaskCreateRequest {
  title: string;
  description?: string;
  assigned_to: string;
}

class TaskAPI {
  private getAuthHeaders() {
    const token = localStorage.getItem('access_token');
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  async listOrganizations(): Promise<Organization[]> {
    const response = await axios.get(
      `${API_BASE_URL}/organizations`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  async listOrganizationUsers(organizationId: string): Promise<OrganizationUser[]> {
    const response = await axios.get(
      `${API_BASE_URL}/organization-users/${organizationId}`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  async createTask(organizationId: string, data: TaskCreateRequest): Promise<Task> {
    const response = await axios.post(
      `${API_BASE_URL}/tasks/${organizationId}`,
      data,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  async getCreatedTasks(organizationId: string): Promise<Task[]> {
    const response = await axios.get(
      `${API_BASE_URL}/tasks/${organizationId}/createdlist`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  async updateTask(organizationId: string, taskId: string, data: TaskCreateRequest): Promise<Task> {
    const response = await axios.put(
      `${API_BASE_URL}/tasks/${organizationId}/${taskId}`,
      data,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }
}

export const taskAPI = new TaskAPI();

// Remove this duplicate export - TaskCreateRequest is already exported above
// export type { TaskCreateRequest };