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
  private static STORAGE_KEY = 'conciously_tasks';
  private static SYNC_QUEUE_KEY = 'conciously_tasks_sync_queue';

  public static getInstance(): TasksService {
    if (!TasksService.instance) {
      TasksService.instance = new TasksService();
    }
    return TasksService.instance;
  }

  // Local storage helpers
  private saveToLocal(tasks: Task[]): void {
    try {
      localStorage.setItem(TasksService.STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Failed to save tasks to local storage:', error);
    }
  }

  private loadFromLocal(): Task[] {
    try {
      const stored = localStorage.getItem(TasksService.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load tasks from local storage:', error);
      return [];
    }
  }

  private addToSyncQueue(action: string, data: any): void {
    try {
      const queue = this.getSyncQueue();
      queue.push({
        id: Date.now().toString(),
        action,
        data,
        timestamp: new Date().toISOString(),
        retryCount: 0
      });
      localStorage.setItem(TasksService.SYNC_QUEUE_KEY, JSON.stringify(queue));
      this.processSyncQueue(); // Try to sync immediately
    } catch (error) {
      console.error('Failed to add to sync queue:', error);
    }
  }

  private getSyncQueue(): any[] {
    try {
      const stored = localStorage.getItem(TasksService.SYNC_QUEUE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to get sync queue:', error);
      return [];
    }
  }

  private async processSyncQueue(): Promise<void> {
    const queue = this.getSyncQueue();
    const processed: string[] = [];

    for (const item of queue) {
      try {
        // Try to sync with backend
        await this.syncItemToBackend(item);
        processed.push(item.id);
      } catch (error) {
        console.error('Failed to sync item:', item, error);
        // Increment retry count
        item.retryCount = (item.retryCount || 0) + 1;
        if (item.retryCount > 3) {
          processed.push(item.id); // Remove after 3 failed attempts
        }
      }
    }

    // Remove processed items from queue
    if (processed.length > 0) {
      const remainingQueue = queue.filter(item => !processed.includes(item.id));
      localStorage.setItem(TasksService.SYNC_QUEUE_KEY, JSON.stringify(remainingQueue));
    }
  }

  private async syncItemToBackend(item: any): Promise<void> {
    const headers = await this.getAuthHeaders();
    
    switch (item.action) {
      case 'create':
        await fetch(ServiceUtils.buildUrl('/tasks'), {
          method: 'POST',
          headers,
          body: JSON.stringify(item.data)
        });
        break;
      case 'update':
        await fetch(ServiceUtils.buildUrl(`/tasks/${item.data.taskId}`), {
          method: 'PUT',
          headers,
          body: JSON.stringify(item.data)
        });
        break;
      case 'delete':
        await fetch(ServiceUtils.buildUrl(`/tasks/${item.data.taskId}`), {
          method: 'DELETE',
          headers
        });
        break;
    }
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
    // Save to local storage immediately
    const localTasks = this.loadFromLocal();
    const newTask = {
      ...taskData,
      taskId: taskData.taskId || Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as Task;
    
    localTasks.push(newTask);
    this.saveToLocal(localTasks);
    
    // Queue for backend sync
    this.addToSyncQueue('create', taskData);
    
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
      console.error('Error creating task (will retry via sync queue):', error);
      return newTask; // Return local version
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
    // Always return from local storage first for immediate response
    let localTasks = this.loadFromLocal();
    
    // Apply filters to local tasks
    if (params) {
      if (params.completed !== undefined) {
        localTasks = localTasks.filter(task => task.completed === params.completed);
      }
      if (params.date) {
        localTasks = localTasks.filter(task => task.date === params.date);
      }
      if (params.category) {
        localTasks = localTasks.filter(task => task.category === params.category);
      }
      if (params.priority) {
        localTasks = localTasks.filter(task => task.priority === params.priority);
      }
      if (params.limit) {
        localTasks = localTasks.slice(0, params.limit);
      }
    }

    // Try to sync with backend in background
    this.syncTasksFromBackend(params);
    
    return { tasks: localTasks, count: localTasks.length };
  }

  private async syncTasksFromBackend(params?: any): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.completed !== undefined) queryParams.append('completed', params.completed.toString());
      if (params?.date) queryParams.append('date', params.date);
      if (params?.category) queryParams.append('category', params.category);
      if (params?.priority) queryParams.append('priority', params.priority);

      const response = await fetch(ServiceUtils.buildUrl(`/tasks?${queryParams}`), {
        method: 'GET',
        headers
      });

      if (response.ok) {
        const result = await response.json();
        // Merge with local tasks (backend takes precedence for existing tasks)
        const localTasks = this.loadFromLocal();
        const backendTasks: Task[] = result.tasks || [];
        
        // Create a map of backend tasks by ID
        const backendTaskMap = new Map(backendTasks.map((task: Task) => [task.taskId, task]));
        
        // Update local tasks with backend data, keep local-only tasks
        const mergedTasks = localTasks.map(localTask => 
          backendTaskMap.get(localTask.taskId) || localTask
        );
        
        // Add any new backend tasks not in local storage
        backendTasks.forEach((backendTask: Task) => {
          if (!localTasks.find(t => t.taskId === backendTask.taskId)) {
            mergedTasks.push(backendTask);
          }
        });
        
        this.saveToLocal(mergedTasks);
      }
    } catch (error) {
      console.error('Background sync failed:', error);
      // Don't throw - local data is still available
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl(`/tasks/${taskId}`), {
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