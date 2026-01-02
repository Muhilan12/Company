// api/organizationApi.ts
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

export interface CreateOrganizationData {
  name: string;
  description?: string;
  file?: File;
}

export interface UpdateOrganizationData {
  name?: string;
  description?: string;
  file?: File;
  status?: 'active' | 'inactive';
}

class OrganizationAPI {
  private getAuthHeaders() {
    const token = localStorage.getItem('access_token');
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  async createOrganization(data: CreateOrganizationData): Promise<Organization> {
    const formData = new FormData();
    formData.append('name', data.name);
    if (data.description) {
      formData.append('description', data.description);
    }
    if (data.file) {
      formData.append('file', data.file);
    }

    const response = await axios.post(
      `${API_BASE_URL}/organizations`,
      formData,
      {
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  async updateOrganization(
    organizationId: string,
    data: UpdateOrganizationData
  ): Promise<Organization> {
    const formData = new FormData();
    if (data.name) {
      formData.append('name', data.name);
    }
    if (data.description) {
      formData.append('description', data.description);
    }
    if (data.file) {
      formData.append('file', data.file);
    }
    if (data.status) {
      formData.append('status', data.status);
    }

    const response = await axios.put(
      `${API_BASE_URL}/organizations/${organizationId}`,
      formData,
      {
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  async getOrganization(organizationId: string): Promise<Organization> {
    const response = await axios.get(
      `${API_BASE_URL}/organizations/${organizationId}`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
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

  async deleteOrganization(organizationId: string): Promise<void> {
    await axios.delete(
      `${API_BASE_URL}/organizations/${organizationId}`,
      {
        headers: this.getAuthHeaders(),
      }
    );
  }
}

export const organizationAPI = new OrganizationAPI();