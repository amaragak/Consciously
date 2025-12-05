import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const FOCUSSTATS_TABLE = process.env.TABLE_NAME!;

interface FocusStatsSession {
  userId: string;
  sessionId: string;
  date: string; // YYYY-MM-DD format for easy querying
  startTime: string; // ISO timestamp
  endTime?: string; // ISO timestamp
  duration: number; // in seconds
  status: 'active' | 'completed' | 'interrupted' | 'resisted';
  timerSessionsStarted: number; // Count of timer starts
  sessionsResisted: number; // Count of early stops
  focusGoal?: number; // Daily focus goal in minutes
  notes?: string;
  taskId?: string; // For Level 2 integration
  createdAt: string;
  updatedAt: string;
}

interface AnalyticsQuery {
  timeRange: 'last7days' | 'last14days' | 'last30days';
  startDate?: string;
  endDate?: string;
}

// Default user ID for seeded data when user is not authenticated
const DEFAULT_SEEDED_USER_ID = 'seed-user-focus-stats';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    // Get user ID from Cognito
    let userId = event.requestContext.authorizer?.claims?.sub;
    
    const method = event.httpMethod;
    const pathParameters = event.pathParameters;
    const queryParameters = event.queryStringParameters;

    // For GET requests (read-only), allow unauthenticated access using seeded user ID
    // For write operations (POST, PUT, DELETE), require authentication
    if (!userId) {
      if (method === 'GET') {
        // Use default seeded user ID for read-only requests
        userId = DEFAULT_SEEDED_USER_ID;
        console.log('No authenticated user, using default seeded user ID for GET request');
      } else {
        // Require authentication for write operations
        return createResponse(401, { error: 'Unauthorized' });
      }
    }

    switch (method) {
      case 'GET':
        // Check if this is an analytics query
        if (queryParameters?.analytics === 'true') {
          return await getAnalytics(userId, queryParameters);
        }
        return await getFocusStats(userId, queryParameters);
      
      case 'POST':
        const sessionData = JSON.parse(event.body || '{}');
        return await createFocusSession(userId, sessionData);
      
      case 'PUT':
        const sessionId = pathParameters?.sessionId;
        if (!sessionId) {
          return createResponse(400, { error: 'Session ID required' });
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateFocusSession(userId, sessionId, updateData);
      
      case 'DELETE':
        const deleteSessionId = pathParameters?.sessionId;
        if (!deleteSessionId) {
          return createResponse(400, { error: 'Session ID required' });
        }
        return await deleteFocusSession(userId, deleteSessionId);
      
      default:
        return createResponse(405, { error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function getFocusStats(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const limit = parseInt(queryParams?.limit || '50');
    const startDate = queryParams?.startDate;
    const endDate = queryParams?.endDate;

    let command;
    
    if (startDate && endDate) {
      // Query by date range using GSI
      command = new QueryCommand({
        TableName: FOCUSSTATS_TABLE,
        IndexName: 'userId-date-index',
        KeyConditionExpression: 'userId = :userId AND #date BETWEEN :startDate AND :endDate',
        ExpressionAttributeNames: {
          '#date': 'date'
        },
        ExpressionAttributeValues: {
          ':userId': userId,
          ':startDate': startDate,
          ':endDate': endDate
        },
        Limit: limit,
        ScanIndexForward: false
      });
    } else {
      // Query all sessions for user
      command = new QueryCommand({
        TableName: FOCUSSTATS_TABLE,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId
        },
        Limit: limit,
        ScanIndexForward: false
      });
    }

    const result = await docClient.send(command);
    
    return createResponse(200, {
      sessions: result.Items || [],
      count: result.Count || 0
    });
  } catch (error) {
    console.error('Error getting focus stats:', error);
    return createResponse(500, { error: 'Failed to get focus stats' });
  }
}

async function getAnalytics(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const timeRange = queryParams?.timeRange || 'last7days';
    const { startDate, endDate } = getDateRange(timeRange);

    // Query sessions within date range
    const command = new QueryCommand({
      TableName: FOCUSSTATS_TABLE,
      IndexName: 'userId-date-index',
      KeyConditionExpression: 'userId = :userId AND #date BETWEEN :startDate AND :endDate',
      ExpressionAttributeNames: {
        '#date': 'date'
      },
      ExpressionAttributeValues: {
        ':userId': userId,
        ':startDate': startDate,
        ':endDate': endDate
      }
    });

    const result = await docClient.send(command);
    const sessions = result.Items as FocusStatsSession[] || [];

    // Calculate analytics
    const analytics = calculateAnalytics(sessions, startDate, endDate);

    return createResponse(200, analytics);
  } catch (error) {
    console.error('Error getting analytics:', error);
    return createResponse(500, { error: 'Failed to get analytics' });
  }
}

async function createFocusSession(userId: string, sessionData: any): Promise<APIGatewayProxyResult> {
  if (!sessionData.duration) {
    return createResponse(400, { error: 'Duration is required' });
  }

  try {
    const sessionId = uuidv4();
    const now = new Date().toISOString();
    const date = new Date(sessionData.startTime || now).toISOString().split('T')[0];
    
    const session: FocusStatsSession = {
      userId,
      sessionId,
      date,
      startTime: sessionData.startTime || now,
      endTime: sessionData.endTime,
      duration: sessionData.duration,
      status: sessionData.status || 'completed',
      timerSessionsStarted: sessionData.timerSessionsStarted || 1,
      sessionsResisted: sessionData.sessionsResisted || 0,
      focusGoal: sessionData.focusGoal,
      notes: sessionData.notes,
      taskId: sessionData.taskId,
      createdAt: now,
      updatedAt: now
    };

    const command = new PutCommand({
      TableName: FOCUSSTATS_TABLE,
      Item: session
    });

    await docClient.send(command);

    return createResponse(201, {
      message: 'Focus session created successfully',
      session: session
    });
  } catch (error) {
    console.error('Error creating focus session:', error);
    return createResponse(500, { error: 'Failed to create focus session' });
  }
}

async function updateFocusSession(userId: string, sessionId: string, updateData: Partial<FocusStatsSession>): Promise<APIGatewayProxyResult> {
  try {
    // First, get the existing session
    const getCommand = new GetCommand({
      TableName: FOCUSSTATS_TABLE,
      Key: { userId, sessionId }
    });

    const existingSession = await docClient.send(getCommand);
    if (!existingSession.Item) {
      return createResponse(404, { error: 'Focus session not found' });
    }

    // Update the session
    const updatedSession: FocusStatsSession = {
      ...existingSession.Item as FocusStatsSession,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Update date if startTime changed
    if (updateData.startTime) {
      updatedSession.date = new Date(updateData.startTime).toISOString().split('T')[0];
    }

    const putCommand = new PutCommand({
      TableName: FOCUSSTATS_TABLE,
      Item: updatedSession
    });

    await docClient.send(putCommand);

    return createResponse(200, updatedSession);
  } catch (error) {
    console.error('Error updating focus session:', error);
    return createResponse(500, { error: 'Failed to update focus session' });
  }
}

async function deleteFocusSession(userId: string, sessionId: string): Promise<APIGatewayProxyResult> {
  try {
    const command = new DeleteCommand({
      TableName: FOCUSSTATS_TABLE,
      Key: { userId, sessionId }
    });

    await docClient.send(command);

    return createResponse(200, {
      message: 'Focus session deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting focus session:', error);
    return createResponse(500, { error: 'Failed to delete focus session' });
  }
}

function getDateRange(timeRange: string): { startDate: string; endDate: string } {
  const today = new Date();
  const endDate = today.toISOString().split('T')[0];
  
  let daysBack = 7;
  switch (timeRange) {
    case 'last14days':
      daysBack = 14;
      break;
    case 'last30days':
      daysBack = 30;
      break;
    default:
      daysBack = 7;
  }
  
  const startDate = new Date(today.getTime() - (daysBack - 1) * 24 * 60 * 60 * 1000)
    .toISOString().split('T')[0];
  
  return { startDate, endDate };
}

function calculateAnalytics(sessions: FocusStatsSession[], startDate: string, endDate: string) {
  // Group sessions by date
  const sessionsByDate: Record<string, FocusStatsSession[]> = {};
  const dateRange = getDateArray(startDate, endDate);
  
  // Initialize all dates with empty arrays
  dateRange.forEach(date => {
    sessionsByDate[date] = [];
  });
  
  // Group actual sessions by date
  sessions.forEach(session => {
    if (sessionsByDate[session.date]) {
      sessionsByDate[session.date].push(session);
    }
  });

  // Calculate daily stats
  const dailyStats = dateRange.map(date => {
    const daySessions = sessionsByDate[date];
    const totalDuration = daySessions.reduce((sum, session) => sum + session.duration, 0);
    const timerSessionsStarted = daySessions.reduce((sum, session) => sum + session.timerSessionsStarted, 0);
    const sessionsResisted = daySessions.reduce((sum, session) => sum + session.sessionsResisted, 0);
    const completedSessions = daySessions.filter(s => s.status === 'completed').length;
    
    return {
      date,
      totalDuration: Math.round(totalDuration / 60), // Convert to minutes
      timerSessionsStarted,
      sessionsResisted,
      completedSessions,
      goalMet: false // Will be calculated based on user's goal
    };
  });

  // Calculate totals
  const totalFocusTime = dailyStats.reduce((sum, day) => sum + day.totalDuration, 0);
  const totalTimerSessions = dailyStats.reduce((sum, day) => sum + day.timerSessionsStarted, 0);
  const totalSessionsResisted = dailyStats.reduce((sum, day) => sum + day.sessionsResisted, 0);
  
  // Get user's focus goal (from most recent session)
  const latestSession = sessions
    .filter(s => s.focusGoal !== undefined && s.focusGoal !== null)
    .sort((a, b) => {
      const aTime = new Date((a as any).createdAt || a.startTime || a.date).getTime();
      const bTime = new Date((b as any).createdAt || b.startTime || b.date).getTime();
      return bTime - aTime;
    })[0];

  const dailyFocusGoal = latestSession?.focusGoal ?? 60; // Default 60 minutes

  // Update goal met status
  dailyStats.forEach(day => {
    day.goalMet = day.totalDuration >= dailyFocusGoal;
  });

  return {
    timeRange: `${startDate} to ${endDate}`,
    dailyStats,
    summary: {
      totalFocusTime, // in minutes
      totalTimerSessions,
      totalSessionsResisted,
      dailyFocusGoal,
      daysGoalMet: dailyStats.filter(day => day.goalMet).length,
      totalDays: dailyStats.length,
      averageDailyFocus: Math.round(totalFocusTime / dailyStats.length)
    }
  };
}

function getDateArray(startDate: string, endDate: string): string[] {
  const dates = [];
  const current = new Date(startDate);
  const end = new Date(endDate);
  
  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
} 