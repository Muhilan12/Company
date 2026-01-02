// api/organizationUserApi.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export interface OrganizationUser {
  user_id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  joined_at: string;
  organization_id?: string; // Added optional organization_id field
}

export interface UserInviteRequest {
  name: string;
  email: string;
  role: string;
}

export interface SetPasswordRequest {
  password: string;
}

export interface InviteResponse {
  message: string;
  userId: string;
  name: string;
  role: string;
}

export interface AcceptInviteResponse {
  message: string;
  userId: string;
  name: string;
}

class OrganizationUserAPI {
  private getAuthHeaders() {
    const token = localStorage.getItem('access_token');
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  async inviteUser(
    organizationId: string,
    data: UserInviteRequest
  ): Promise<InviteResponse> {
    const response = await axios.post(
      `${API_BASE_URL}/organization-users/${organizationId}/invite-user`,
      data,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  async listOrganizationUsers(): Promise<OrganizationUser[]> {
    const response = await axios.get(
      `${API_BASE_URL}/organization-users`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // NEW: Get users for a specific organization
  async getOrganizationUsers(organizationId: string): Promise<OrganizationUser[]> {
    const response = await axios.get(
      `${API_BASE_URL}/organization-users/${organizationId}/users`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // NEW: Get user details by ID
  async getUserDetails(userId: string): Promise<OrganizationUser> {
    const response = await axios.get(
      `${API_BASE_URL}/organization-users/user/${userId}`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // NEW: Update user role
  async updateUserRole(
    organizationId: string,
    userId: string,
    role: string
  ): Promise<OrganizationUser> {
    const response = await axios.put(
      `${API_BASE_URL}/organization-users/${organizationId}/users/${userId}/role`,
      { role },
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // NEW: Remove user from organization
  async removeUser(
    organizationId: string,
    userId: string
  ): Promise<{ message: string }> {
    const response = await axios.delete(
      `${API_BASE_URL}/organization-users/${organizationId}/users/${userId}`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  async acceptInvite(
    token: string,
    data: SetPasswordRequest
  ): Promise<AcceptInviteResponse> {
    const response = await axios.post(
      `${API_BASE_URL}/organization-users/accept-invite/${token}`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  }
}

export const organizationUserAPI = new OrganizationUserAPI();