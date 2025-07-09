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
  private static INITIALIZED_KEY = 'conciously_tasks_initialized';

  public static getInstance(): TasksService {
    if (!TasksService.instance) {
      TasksService.instance = new TasksService();
    }
    return TasksService.instance;
  }

  // Check if tasks have been initialized from backend
  public async isInitialized(): Promise<boolean> {
    return new Promise((resolve) => {
      chrome.storage.local.get([TasksService.INITIALIZED_KEY], (result) => {
        resolve(result[TasksService.INITIALIZED_KEY] === true);
      });
    });
  }

  // Mark as initialized in local storage
  public async markAsInitialized(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [TasksService.INITIALIZED_KEY]: true }, () => {
        resolve();
      });
    });
  }

  // Initialize tasks from backend (called on first sign-in)
  public async initializeFromBackend(): Promise<Task[]> {
    try {
      console.log('Initializing tasks from backend...');
      const { tasks } = await this.getTasksFromBackend({ limit: 1000 });
      await this.saveToLocal(tasks);
      await this.markAsInitialized();
      console.log('Tasks initialized from backend:', tasks.length);
      return tasks;
    } catch (error) {
      console.error('Failed to initialize tasks from backend:', error);
      throw error;
    }
  }

  // Load tasks from local storage (instant)
  public async getLocalTasks(): Promise<Task[]> {
    return new Promise((resolve) => {
      chrome.storage.local.get([TasksService.STORAGE_KEY], (result) => {
        const tasks = result[TasksService.STORAGE_KEY] || [];
        resolve(tasks);
      });
    });
  }

  // Save tasks to local storage
  private async saveToLocal(tasks: Task[]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [TasksService.STORAGE_KEY]: tasks }, () => {
        resolve();
      });
    });
  }

  // Update local tasks and sync to backend in background
  public async updateLocalTasks(updatedTasks: Task[]): Promise<void> {
    // Update local storage immediately
    await this.saveToLocal(updatedTasks);
    
    // Sync to backend in background (no UI wait)
    this.syncToBackend(updatedTasks).catch(error => {
      console.error('Background sync failed:', error);
    });
  }

  // Sync tasks to backend in background
  private async syncToBackend(tasks: Task[]): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      
      // For now, we'll sync the entire task list
      // In a more sophisticated implementation, you might want to track individual changes
      const response = await fetch(ServiceUtils.buildUrl('/tasks/sync'), {
        method: 'POST',
        headers,
        body: JSON.stringify({ tasks })
      });
      
      if (!response.ok) {
        throw new Error('Backend sync failed');
      }
      
      console.log('Tasks synced to backend successfully');
    } catch (error) {
      console.error('Failed to sync tasks to backend:', error);
      // Add to sync queue for retry
      this.addToSyncQueue('sync_all', { tasks });
    }
  }

  // Fetch fresh list from backend, save to local and return (legacy method)
  public async fetchTasksFromBackend(params?: any): Promise<Task[]> {
    const { tasks } = await this.getTasksFromBackend(params);
    await this.saveToLocal(tasks);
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
      case 'sync_all':
        await fetch(ServiceUtils.buildUrl('/tasks/sync'), {
          method: 'POST',
          headers,
          body: JSON.stringify(item.data)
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
      // Add to local storage immediately
      const localTasks = await this.getLocalTasks();
      const updatedTasks = [...localTasks, newTask];
      await this.updateLocalTasks(updatedTasks);

      // Try to sync to backend in background
      const headers = await this.getAuthHeaders();
      const response = await fetch(ServiceUtils.buildUrl('/tasks'), {
        method: 'POST',
        headers,
        body: JSON.stringify(taskData)
      });

      if (response.ok) {
        const result = await response.json();
        // Update the local task with the real backend ID if needed
        return result;
      }

      return newTask;
    } catch (error) {
      console.error('Error creating task:', error);
      // Task is already in local storage, return it
      return newTask;
    }
  }

  async updateTask(taskId: string, updateData: Partial<Task>): Promise<Task> {
    try {
      // Update local storage immediately
      const localTasks = await this.getLocalTasks();
      const updatedTasks = localTasks.map(task => 
        task.taskId === taskId 
          ? { ...task, ...updateData, updatedAt: new Date().toISOString() }
          : task
      );
      await this.updateLocalTasks(updatedTasks);

      // Find the updated task
      const updatedTask = updatedTasks.find(task => task.taskId === taskId);
      if (!updatedTask) throw new Error('Task not found');

      // Try to sync to backend in background
      const headers = await this.getAuthHeaders();
      await fetch(ServiceUtils.buildUrl(`/tasks/${taskId}`), {
        method: 'PUT',
        headers,
        body: JSON.stringify(updateData)
      });

      return updatedTask;
    } catch (error) {
      console.error('Error updating task:', error);
      // Return the locally updated task
      const localTasks = await this.getLocalTasks();
      const updatedTask = localTasks.find(task => task.taskId === taskId);
      if (!updatedTask) throw new Error('Task not found');
      return updatedTask;
    }
  }

  async getTask(taskId: string): Promise<Task> {
    const localTasks = await this.getLocalTasks();
    const task = localTasks.find(t => t.taskId === taskId);
    if (!task) throw new Error('Task not found');
    return task;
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
    // Always return from local storage for instant response
    const localTasks = await this.getLocalTasks();
    
    let filteredTasks = localTasks;
    
    if (params?.completed !== undefined) {
      filteredTasks = filteredTasks.filter(task => task.completed === params.completed);
    }
    
    if (params?.schedule) {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      
      switch (params.schedule) {
        case 'today':
          filteredTasks = filteredTasks.filter(task => task.date === today);
          break;
        case 'tomorrow':
          filteredTasks = filteredTasks.filter(task => task.date === tomorrow);
          break;
        case 'later':
          filteredTasks = filteredTasks.filter(task => {
            const taskDate = new Date(task.date);
            const tomorrowDate = new Date(tomorrow);
            return taskDate > tomorrowDate;
          });
          break;
      }
    }
    
    if (params?.category) {
      filteredTasks = filteredTasks.filter(task => task.category === params.category);
    }
    
    if (params?.priority) {
      filteredTasks = filteredTasks.filter(task => task.priority === params.priority);
    }
    
    if (params?.limit) {
      filteredTasks = filteredTasks.slice(0, params.limit);
    }
    
    return {
      tasks: filteredTasks,
      count: filteredTasks.length
    };
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      // Remove from local storage immediately
      const localTasks = await this.getLocalTasks();
      const updatedTasks = localTasks.filter(task => task.taskId !== taskId);
      await this.updateLocalTasks(updatedTasks);

      // Try to sync to backend in background
      const headers = await this.getAuthHeaders();
      await fetch(ServiceUtils.buildUrl(`/tasks/${taskId}`), {
        method: 'DELETE',
        headers
      });
    } catch (error) {
      console.error('Error deleting task:', error);
      // Task is already removed from local storage
    }
  }

  async getTasksForToday(): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ schedule: 'today' });
  }

  async getCompletedTasks(limit: number = 50): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ completed: true, limit });
  }

  async getTasksByPriority(priority: 'high' | 'medium' | 'low' | 'none'): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ priority });
  }

  async markTaskComplete(taskId: string): Promise<Task> {
    return this.updateTask(taskId, { 
      completed: true, 
      completedAt: new Date().toISOString(),
      status: 'completed'
    });
  }

  async addSubtask(taskId: string, subtaskText: string): Promise<Task> {
    const subtask: Subtask = {
      id: Date.now().toString(),
      text: subtaskText,
      completed: false,
      createdAt: new Date().toISOString()
    };

    const task = await this.getTask(taskId);
    const updatedTask = {
      ...task,
      subtasks: [...(task.subtasks || []), subtask]
    };

    return this.updateTask(taskId, updatedTask);
  }

  async updateSubtask(taskId: string, subtaskId: string, updates: Partial<Subtask>): Promise<Task> {
    const task = await this.getTask(taskId);
    const updatedSubtasks = (task.subtasks || []).map(subtask =>
      subtask.id === subtaskId ? { ...subtask, ...updates } : subtask
    );

    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  async removeSubtask(taskId: string, subtaskId: string): Promise<Task> {
    const task = await this.getTask(taskId);
    const updatedSubtasks = (task.subtasks || []).filter(subtask => subtask.id !== subtaskId);

    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  async updateTaskStatus(taskId: string, status: 'todo' | 'in-progress' | 'completed'): Promise<Task> {
    const updates: Partial<Task> = { status };
    
    if (status === 'completed') {
      updates.completed = true;
      updates.completedAt = new Date().toISOString();
    } else {
      updates.completed = false;
      updates.completedAt = undefined;
    }

    return this.updateTask(taskId, updates);
  }

  async getTasksForTomorrow(): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ schedule: 'tomorrow' });
  }

  async getTasksForLater(): Promise<{ tasks: Task[]; count: number }> {
    return this.getTasks({ schedule: 'later' });
  }

  async getAllTasksSortedByPriority(): Promise<{ tasks: Task[]; count: number }> {
    const { tasks } = await this.getTasks();
    const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3, 'none': 4 };
    
    const sortedTasks = tasks.sort((a, b) => {
      const priorityA = priorityOrder[a.priority] || 4;
      const priorityB = priorityOrder[b.priority] || 4;
      return priorityA - priorityB;
    });

    return { tasks: sortedTasks, count: sortedTasks.length };
  }

  async getFirstTodayTask(): Promise<Task | null> {
    const { tasks } = await this.getTasksForToday();
    const uncompletedTasks = tasks.filter(task => !task.completed);
    
    if (uncompletedTasks.length === 0) return null;
    
    // Sort by priority and return the first one
    const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3, 'none': 4 };
    uncompletedTasks.sort((a, b) => {
      const priorityA = priorityOrder[a.priority] || 4;
      const priorityB = priorityOrder[b.priority] || 4;
      return priorityA - priorityB;
    });
    
    return uncompletedTasks[0];
  }

  async getCompletedTasksWithHistory(limit: number = 50): Promise<{ tasks: Task[]; count: number }> {
    const { tasks } = await this.getCompletedTasks(limit);
    
    // Sort by completion date (most recent first)
    const sortedTasks = tasks.sort((a, b) => {
      const dateA = new Date(a.completedAt || a.updatedAt);
      const dateB = new Date(b.completedAt || b.updatedAt);
      return dateB.getTime() - dateA.getTime();
    });
    
    return { tasks: sortedTasks, count: sortedTasks.length };
  }

  // Legacy method for backward compatibility
  private async syncTasksFromBackend(): Promise<void> {
    // This method is no longer used in the new local-first approach
    console.warn('syncTasksFromBackend is deprecated. Use initializeFromBackend instead.');
  }
} 