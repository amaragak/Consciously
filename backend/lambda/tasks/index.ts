import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TASKS_TABLE = process.env.TABLE_NAME!;

/**
 * Convert an incoming date or schedule value into both an ISO date string (YYYY-MM-DD)
 * and a schedule bucket (today | tomorrow | later).
 */
function normaliseSchedule(input?: string): { date: string; schedule: 'today' | 'tomorrow' | 'later' } {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const tomorrow = new Date(today.getTime() + 86400000);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // If client already provided schedule keyword
  if (input === 'today' || input === 'tomorrow' || input === 'later') {
    if (input === 'today') return { date: todayStr, schedule: 'today' };
    if (input === 'tomorrow') return { date: tomorrowStr, schedule: 'tomorrow' };
    // later defaults to one week ahead
    const later = new Date(today.getTime() + 7 * 86400000);
    return { date: later.toISOString().split('T')[0], schedule: 'later' };
  }

  // Treat as explicit date string
  const provided = input || todayStr;
  const providedTime = new Date(provided).getTime();
  const todayTime = new Date(todayStr).getTime();
  const tomorrowTime = new Date(tomorrowStr).getTime();

  if (providedTime === todayTime) return { date: provided, schedule: 'today' };
  if (providedTime === tomorrowTime) return { date: provided, schedule: 'tomorrow' };
  return { date: provided, schedule: 'later' };
}

interface Task {
  userId: string;
  taskId: string;
  text: string;
  completed: boolean;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'high' | 'medium' | 'low' | 'none';
  date: string; // YYYY-MM-DD format
  /**
   * Convenience field so the frontend can query by human-friendly buckets
   * instead of exact calendar dates. Must be one of "today" | "tomorrow" | "later".
   * It is automatically derived from the `date` field if not provided.
   */
  schedule: 'today' | 'tomorrow' | 'later';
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

interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    // Get user ID from Cognito
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return createResponse(401, { error: 'Unauthorized' });
    }

    const method = event.httpMethod;
    const pathParameters = event.pathParameters;
    const queryParameters = event.queryStringParameters;

    switch (method) {
      case 'GET':
        if (pathParameters?.taskId) {
          return await getTask(userId, pathParameters.taskId);
        }
        return await getTasks(userId, queryParameters);
      
      case 'POST':
        const taskData = JSON.parse(event.body || '{}');
        return await createTask(userId, taskData);
      
      case 'PUT':
        const taskId = pathParameters?.taskId;
        if (!taskId) {
          return createResponse(400, { error: 'Task ID required' });
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateTask(userId, taskId, updateData);
      
      case 'DELETE':
        const deleteTaskId = pathParameters?.taskId;
        if (!deleteTaskId) {
          return createResponse(400, { error: 'Task ID required' });
        }
        return await deleteTask(userId, deleteTaskId);
      
      default:
        return createResponse(405, { error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function getTasks(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const limit = parseInt(queryParams?.limit || '50');
    const completed = queryParams?.completed;
    const date = queryParams?.date;
    const schedule = queryParams?.schedule;
    const category = queryParams?.category;
    const priority = queryParams?.priority;

    const buildFilter = () => {
      const parts: string[] = [];
      if (date) parts.push('#date = :date');
      if (schedule) parts.push('#schedule = :schedule');
      if (completed !== undefined) parts.push('completed = :completed');
      if (category) parts.push('category = :category');
      if (priority) parts.push('priority = :priority');
      return parts.join(' AND ');
    };

    const baseParams: any = {
      TableName: TASKS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      Limit: limit
    };

    // Expression attribute names
    const attrNames: Record<string,string> = {};
    if (date) attrNames['#date'] = 'date';
    if (schedule) attrNames['#schedule'] = 'schedule';

    // Add optional values
    if (date) baseParams.ExpressionAttributeValues[':date'] = date;
    if (schedule) baseParams.ExpressionAttributeValues[':schedule'] = schedule;
    if (completed !== undefined) baseParams.ExpressionAttributeValues[':completed'] = completed === 'true';
    if (category) baseParams.ExpressionAttributeValues[':category'] = category;
    if (priority) baseParams.ExpressionAttributeValues[':priority'] = priority;

    const filterExpr = buildFilter();
    if (filterExpr) baseParams.FilterExpression = filterExpr;
    if (Object.keys(attrNames).length) baseParams.ExpressionAttributeNames = attrNames;

    if (!date && !schedule) {
      baseParams.IndexName = 'userId-createdAt-index';
      baseParams.ScanIndexForward = false;
    }

    const command = new QueryCommand(baseParams);

    const result = await docClient.send(command);
    
    return createResponse(200, {
      tasks: result.Items || [],
      count: result.Count || 0
    });
  } catch (error) {
    console.error('Error getting tasks:', error);
    return createResponse(500, { error: 'Failed to get tasks' });
  }
}

async function getTask(userId: string, taskId: string): Promise<APIGatewayProxyResult> {
  try {
    const command = new GetCommand({
      TableName: TASKS_TABLE,
      Key: { userId, taskId }
    });

    const result = await docClient.send(command);
    
    if (!result.Item) {
      return createResponse(404, { error: 'Task not found' });
    }

    return createResponse(200, result.Item);
  } catch (error) {
    console.error('Error getting task:', error);
    return createResponse(500, { error: 'Failed to get task' });
  }
}

async function createTask(userId: string, taskData: any): Promise<APIGatewayProxyResult> {
  if (!taskData.text) {
    return createResponse(400, { error: 'Task text is required' });
  }

  try {
    const taskId = uuidv4();
    const now = new Date().toISOString();
    
    const { date: finalDate, schedule: finalSchedule } = normaliseSchedule(taskData.date);
    
    const task: Task = {
      userId,
      taskId,
      text: taskData.text,
      completed: taskData.completed || false,
      status: taskData.status || 'todo',
      priority: taskData.priority || 'none',
      date: finalDate,
      schedule: taskData.schedule || finalSchedule,
      category: taskData.category,
      estimatedTime: taskData.estimatedTime,
      actualTime: taskData.actualTime,
      tags: taskData.tags || [],
      subtasks: taskData.subtasks || [],
      createdAt: now,
      updatedAt: now,
      dueDate: taskData.dueDate
    };

    // Sync completed status with status field
    if (taskData.status === 'completed' || taskData.completed) {
      task.completed = true;
      task.status = 'completed';
      task.completedAt = now;
    }

    const command = new PutCommand({
      TableName: TASKS_TABLE,
      Item: task
    });

    await docClient.send(command);

    return createResponse(201, {
      message: 'Task created successfully',
      task: task
    });
  } catch (error) {
    console.error('Error creating task:', error);
    return createResponse(500, { error: 'Failed to create task' });
  }
}

async function updateTask(userId: string, taskId: string, updateData: Partial<Task>): Promise<APIGatewayProxyResult> {
  try {
    // First, get the existing task
    const getCommand = new GetCommand({
      TableName: TASKS_TABLE,
      Key: { userId, taskId }
    });

    const existingTask = await docClient.send(getCommand);
    if (!existingTask.Item) {
      return createResponse(404, { error: 'Task not found' });
    }

    const now = new Date().toISOString();
    
    // Update the task
    const updatedTask: Task = {
      ...existingTask.Item as Task,
      ...updateData,
      updatedAt: now
    };

    // Don't allow changing userId or taskId
    updatedTask.userId = userId;
    updatedTask.taskId = taskId;

    // Set completedAt when task is marked as completed
    if (updateData.completed === true && !existingTask.Item.completed) {
      updatedTask.completedAt = now;
    } else if (updateData.completed === false) {
      delete updatedTask.completedAt;
    }

    // Sync status with completed field
    if (updateData.status === 'completed' || updateData.completed === true) {
      updatedTask.completed = true;
      updatedTask.status = 'completed';
      if (!existingTask.Item.completed) {
        updatedTask.completedAt = now;
      }
    } else if (updateData.status === 'todo' || updateData.status === 'in-progress') {
      updatedTask.completed = false;
      delete updatedTask.completedAt;
    } else if (updateData.completed === false) {
      updatedTask.completed = false;
      updatedTask.status = 'todo';
      delete updatedTask.completedAt;
    }

    // If client provided new date or schedule, keep them in sync
    if (updateData.date || updateData.schedule) {
      const { date: syncedDate, schedule: syncedSchedule } = (() => {
        // Prefer explicit schedule from updateData
        if (updateData.schedule) {
          return normaliseSchedule(updateData.schedule);
        }
        return normaliseSchedule(updateData.date as string);
      })();

      updatedTask.date = syncedDate;
      updatedTask.schedule = syncedSchedule;
    }

    const putCommand = new PutCommand({
      TableName: TASKS_TABLE,
      Item: updatedTask
    });

    await docClient.send(putCommand);

    return createResponse(200, updatedTask);
  } catch (error) {
    console.error('Error updating task:', error);
    return createResponse(500, { error: 'Failed to update task' });
  }
}

async function deleteTask(userId: string, taskId: string): Promise<APIGatewayProxyResult> {
  try {
    // Hard delete for tasks (can be changed to soft delete if needed)
    const command = new DeleteCommand({
      TableName: TASKS_TABLE,
      Key: { userId, taskId }
    });

    await docClient.send(command);

    return createResponse(200, {
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    return createResponse(500, { error: 'Failed to delete task' });
  }
} 