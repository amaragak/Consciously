import { AuthService } from './AuthService';
import { ServiceUtils } from './utils';

export interface Task {
  userId: string;
  taskId: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  date: string; // YYYY-MM-DD format
  category?: string;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes (tracked during focus sessions)
  tags?: string[];
  subtasks?: Subtask[];
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  completedAt?: string; // ISO timestamp
  dueDate?: string; // ISO timestamp
}

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export class TasksService {
  private static instance: TasksService;

  public static getInstance(): TasksService {
    if (!TasksService.instance) {
      TasksService.instance = new TasksService();
    }
    return TasksService.instance;
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    try {
      const authHeaders = await ServiceUtils.getAuthHeaders();
      return {
        'Content-Type': 'application/json',
        ...authHeaders
      };
    } catch (error) {
      console.error('Error getting auth token:', error);
      throw new Error('Authentication required');
    }
  }

  async createTask(taskData: Partial<Task>): Promise<Task> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/tasks'), {
        method: 'POST',
        headers,
        body: JSON.stringify(taskData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create task: ${response.statusText}`);
      }

      const result = await response.json();
      return result.task;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  async updateTask(taskId: string, updateData: Partial<Task>): Promise<Task> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/tasks/${taskId}`), {
        method: 'PUT',
        headers,
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update task: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  async getTask(taskId: string): Promise<Task> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/tasks/${taskId}`), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to get task: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting task:', error);
      throw error;
    }
  }

  async getTasks(params?: {
    limit?: number;
    completed?: boolean;
    date?: string;
    category?: string;
    priority?: 'low' | 'medium' | 'high';
  }): Promise<{ tasks: Task[]; count: number }> {
    try {
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.completed !== undefined) queryParams.append('completed', params.completed.toString());
      if (params?.date) queryParams.append('date', params.date);
      if (params?.category) queryParams.append('category', params.category);
      if (params?.priority) queryParams.append('priority', params.priority);

      const response = await fetch(`${this.baseUrl}/tasks?${queryParams}`, {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to get tasks: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting tasks:', error);
      throw error;
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}`, {
        method: 'DELETE',
        headers
      });

      if (!response.ok) {
        throw new Error(`Failed to delete task: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }

  // Helper methods for common operations
  async getTasksForToday(): Promise<{ tasks: Task[]; count: number }> {
    const today = new Date().toISOString().split('T')[0];
    return this.getTasks({ date: today, completed: false });
  }

  async getCompletedTasks(limit: number = 50): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ completed: true, limit });
  }

  async getTasksByPriority(priority: 'low' | 'medium' | 'high'): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ priority, completed: false });
  }

  async markTaskComplete(taskId: string): Promise<Task> {
    return this.updateTask(taskId, { 
      completed: true,
      completedAt: new Date().toISOString()
    });
  }

  async addSubtask(taskId: string, subtaskText: string): Promise<Task> {
    const task = await this.getTask(taskId);
    const newSubtask: Subtask = {
      id: Date.now().toString(),
      text: subtaskText,
      completed: false,
      createdAt: new Date().toISOString()
    };
    
    const updatedSubtasks = [...(task.subtasks || []), newSubtask];
    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  async updateSubtask(taskId: string, subtaskId: string, updates: Partial<Subtask>): Promise<Task> {
    const task = await this.getTask(taskId);
    const updatedSubtasks = task.subtasks?.map(subtask => 
      subtask.id === subtaskId ? { ...subtask, ...updates } : subtask
    ) || [];
    
    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  async removeSubtask(taskId: string, subtaskId: string): Promise<Task> {
    const task = await this.getTask(taskId);
    const updatedSubtasks = task.subtasks?.filter(subtask => subtask.id !== subtaskId) || [];
    
    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }
} 