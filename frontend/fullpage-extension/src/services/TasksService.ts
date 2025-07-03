import { AuthService } from './AuthService';
import { ServiceUtils } from './utils';

export interface Task {
  userId: string;
  taskId: string;
  text: string;
  completed: boolean;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'high' | 'medium' | 'low' | 'none';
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

  // Local persistence removed – tasks live only in backend now.
  private saveToLocal(tasks: Task[]): void {
    try {
      localStorage.setItem(TasksService.STORAGE_KEY, JSON.stringify(tasks));
    } catch (_) {}
  }

  public getLocalTasks(): Task[] {
    try {
      const raw = localStorage.getItem(TasksService.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  // Fetch fresh list from backend, save to local and return
  public async fetchTasksFromBackend(params?: any): Promise<Task[]> {
    const { tasks } = await this.getTasksFromBackend(params);
    this.saveToLocal(tasks);
    return tasks;
  }

  private async getTasksFromBackend(params?: any): Promise<{tasks:Task[];count:number}> {
    const headers = await this.getAuthHeaders();
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.completed !== undefined) queryParams.append('completed', params.completed.toString());
    if (params?.schedule) queryParams.append('schedule', params.schedule);
    else if (params?.date) queryParams.append('date', params.date);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.priority) queryParams.append('priority', params.priority);

    const response = await fetch(ServiceUtils.buildUrl(`/tasks?${queryParams}`), {
      method: 'GET',
      headers
    });
    if (!response.ok) throw new Error('Backend fetch failed');
    return response.json();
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
    const newTask = {
      ...taskData,
      taskId: taskData.taskId || Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as Task;

    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/tasks'), {
        method: 'POST',
        headers,
        body: JSON.stringify(taskData)
      });

      if (!response.ok) {
        console.error('Error creating task:', response.statusText);
        // Optimistically keep local
        const cached = this.getLocalTasks();
        this.saveToLocal([...cached, newTask]);
        return newTask;
      }

      const result = await response.json();
      // Update local cache with new task
      const updated = [...this.getLocalTasks(), result.task];
      this.saveToLocal(updated);
      return result.task;
    } catch (error) {
      console.error('Error creating task:', error);
      // Optimistically keep local
      const cached = this.getLocalTasks();
      this.saveToLocal([...cached, newTask]);
      return newTask;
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

      const updatedTask = await response.json();
      const rest = this.getLocalTasks().filter(t => t.taskId !== updatedTask.taskId);
      this.saveToLocal([...rest, updatedTask]);
      return updatedTask;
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
    schedule?: 'today' | 'tomorrow' | 'later';
    /** @deprecated use schedule */
    date?: string;
    category?: string;
    priority?: 'high' | 'medium' | 'low' | 'none';
  }): Promise<{ tasks: Task[]; count: number }> {
    // Fetch directly from backend; no local fallback
    try {
      const headers = await this.getAuthHeaders();
      const queryParams = new URLSearchParams();
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.completed !== undefined) queryParams.append('completed', params.completed.toString());
      if (params?.schedule) queryParams.append('schedule', params.schedule);
      else if (params?.date) queryParams.append('date', params.date);
      if (params?.category) queryParams.append('category', params.category);
      if (params?.priority) queryParams.append('priority', params.priority);

      const response = await fetch(ServiceUtils.buildUrl(`/tasks?${queryParams}`), {
        method: 'GET',
        headers
      });

      if (!response.ok) throw new Error(`Server error: ${response.statusText}`);
      const result = await response.json();
      return { tasks: result.tasks || [], count: result.count || 0 };
    } catch (error) {
      console.error('Error fetching tasks from backend:', error);
      return { tasks: [], count: 0 };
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
      const remaining = this.getLocalTasks().filter(t => t.taskId !== taskId);
      this.saveToLocal(remaining);
    } catch (error) {
      console.error('Error deleting task:', error);
      // Nothing further; user asked to avoid extra sync layers
    }
  }

  // Helper methods for common operations
  async getTasksForToday(): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ schedule: 'today', completed: false });
  }

  async getCompletedTasks(limit: number = 50): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ completed: true, limit });
  }

  async getTasksByPriority(priority: 'high' | 'medium' | 'low' | 'none'): Promise<{ tasks: Task[]; count: number }> {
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

  // New methods for status management
  async updateTaskStatus(taskId: string, status: 'todo' | 'in-progress' | 'completed'): Promise<Task> {
    const updateData: Partial<Task> = { status };
    
    if (status === 'completed') {
      updateData.completed = true;
      updateData.completedAt = new Date().toISOString();
    } else {
      updateData.completed = false;
      updateData.completedAt = undefined;
    }
    
    return this.updateTask(taskId, updateData);
  }

  async getTasksForTomorrow(): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ schedule: 'tomorrow', completed: false });
  }

  async getTasksForLater(): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ schedule: 'later', completed: false });
  }

  async getAllTasksSortedByPriority(): Promise<{ tasks: Task[]; count: number }> {
    const allTasks = await this.getTasks({ completed: false });
    
    // Sort by priority: high -> medium -> low -> none
    const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3, 'none': 4 };
    const sortedTasks = allTasks.tasks.sort((a, b) => {
      const priorityA = priorityOrder[a.priority] || 4;
      const priorityB = priorityOrder[b.priority] || 4;
      return priorityA - priorityB;
    });
    
    return { tasks: sortedTasks, count: sortedTasks.length };
  }

  async getFirstTodayTask(): Promise<Task | null> {
    const todayTasks = await this.getTasksForToday();
    if (todayTasks.tasks.length === 0) return null;
    
    // Sort by priority and return the first one
    const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3, 'none': 4 };
    const sortedTasks = todayTasks.tasks.sort((a, b) => {
      const priorityA = priorityOrder[a.priority] || 4;
      const priorityB = priorityOrder[b.priority] || 4;
      return priorityA - priorityB;
    });
    
    return sortedTasks[0];
  }

  async getCompletedTasksWithHistory(limit: number = 50): Promise<{ tasks: Task[]; count: number }> {
    const completedTasks = await this.getTasks({ completed: true, limit });
    
    // Sort by completion date (most recent first)
    const sortedTasks = completedTasks.tasks.sort((a, b) => {
      const dateA = new Date(a.completedAt || a.updatedAt).getTime();
      const dateB = new Date(b.completedAt || b.updatedAt).getTime();
      return dateB - dateA;
    });
    
    return { tasks: sortedTasks, count: sortedTasks.length };
  }

  // syncTasksFromBackend removed – single source of truth is backend
  private async syncTasksFromBackend(): Promise<void> {}
} 