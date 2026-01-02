// api/taskApi.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export interface Task {
  id: string;
  title: string;
  description: string;
  assigned_to: string;
  created_by: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
  status?: string;
}

export interface TaskCreateRequest {
  title: string;
  description: string;
  assigned_to: string;
}

export interface TaskUpdateRequest {
  title: string;
  description: string;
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

  // ✓ Correct: Matches POST /tasks/{organization_id}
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

  // ✗ Fixed: Updated to match GET /tasks/{organization_id}/createdlist
  async getCreatedTasks(organizationId: string): Promise<Task[]> {
    const response = await axios.get(
      `${API_BASE_URL}/tasks/${organizationId}/createdlist`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // ✗ Fixed: Updated to match PUT /tasks/{organization_id}/{task_id}
  async updateTask(organizationId: string, taskId: string, data: TaskUpdateRequest): Promise<Task> {
    const response = await axios.put(
      `${API_BASE_URL}/tasks/${organizationId}/${taskId}`,
      data,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // ✗ Fixed: Updated to match DELETE /tasks/{task_id} (assuming you'll update backend)
  // Note: Your backend currently uses DELETE /tasks/{task_id} without organization_id
  // If you update backend to include organization_id, change to:
  // DELETE /tasks/${organizationId}/${taskId}
  async deleteTask(taskId: string): Promise<{ detail: string }> {
    const response = await axios.delete(
      `${API_BASE_URL}/tasks/${taskId}`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // ✗ Fixed: Added missing endpoint for assigned tasks
  async getAssignedTasks(organizationId: string): Promise<Task[]> {
    const response = await axios.get(
      `${API_BASE_URL}/tasks/${organizationId}/assigned`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response.data;
  }

  // ✗ Fixed: Added missing endpoint for status update
  async updateTaskStatus(taskId: string, status: string): Promise<{message: string, task: any}> {
    const response = await axios.patch(
      `${API_BASE_URL}/tasks/${taskId}/status`,
      { status }, // Send as query param or request body?
      {
        headers: this.getAuthHeaders(),
        params: { status } // If your backend expects query param
      }
    );
    return response.data;
  }
}

export const taskAPI = new TaskAPI();