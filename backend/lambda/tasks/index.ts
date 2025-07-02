import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TASKS_TABLE = process.env.TABLE_NAME!;

interface Task {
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
    const category = queryParams?.category;
    const priority = queryParams?.priority;

    let command;
    
    if (date) {
      // Query by specific date
      command = new QueryCommand({
        TableName: TASKS_TABLE,
        KeyConditionExpression: 'userId = :userId',
        FilterExpression: '#date = :date' + 
          (completed !== undefined ? ' AND completed = :completed' : '') +
          (category ? ' AND category = :category' : '') +
          (priority ? ' AND priority = :priority' : ''),
        ExpressionAttributeNames: {
          '#date': 'date'
        },
        ExpressionAttributeValues: {
          ':userId': userId,
          ':date': date,
          ...(completed !== undefined && { ':completed': completed === 'true' }),
          ...(category && { ':category': category }),
          ...(priority && { ':priority': priority })
        },
        Limit: limit
      });
    } else {
      // Query all tasks using GSI for date ordering
      command = new QueryCommand({
        TableName: TASKS_TABLE,
        IndexName: 'userId-createdAt-index',
        KeyConditionExpression: 'userId = :userId',
        FilterExpression: 
          (completed !== undefined ? 'completed = :completed' : '') +
          (category ? (completed !== undefined ? ' AND ' : '') + 'category = :category' : '') +
          (priority ? ((completed !== undefined || category) ? ' AND ' : '') + 'priority = :priority' : ''),
        ExpressionAttributeValues: {
          ':userId': userId,
          ...(completed !== undefined && { ':completed': completed === 'true' }),
          ...(category && { ':category': category }),
          ...(priority && { ':priority': priority })
        },
        Limit: limit,
        ScanIndexForward: false // Most recent first
      });
    }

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
    const today = new Date().toISOString().split('T')[0];
    
    const task: Task = {
      userId,
      taskId,
      text: taskData.text,
      completed: taskData.completed || false,
      priority: taskData.priority || 'medium',
      date: taskData.date || today,
      category: taskData.category,
      estimatedTime: taskData.estimatedTime,
      actualTime: taskData.actualTime,
      tags: taskData.tags || [],
      subtasks: taskData.subtasks || [],
      createdAt: now,
      updatedAt: now,
      dueDate: taskData.dueDate
    };

    // Set completedAt if task is completed
    if (task.completed) {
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