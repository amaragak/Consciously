import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const BREAKSTATS_TABLE = process.env.TABLE_NAME!;

interface BreakStatsSession {
  userId: string;
  sessionId: string;
  date: string; // YYYY-MM-DD format for easy querying
  startTime: string; // ISO timestamp
  endTime?: string; // ISO timestamp
  duration: number; // in seconds
  breakType: 'Mindfulness' | 'Creative' | 'Reset' | 'Stillness' | 'Movement' | 'Social' | 'Other';
  breakGoal?: number; // Daily break goal in minutes
  breakSource?: 'timer' | 'video' | 'audio'; // Source of the break (timer, video player, audio player)
  status: 'active' | 'completed' | 'interrupted';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface BreakAnalytics {
  timeRange: string;
  dailyStats: DailyBreakStats[];
  summary: BreakSummary;
}

interface DailyBreakStats {
  date: string;
  totalDuration: number; // in minutes
  breaksTaken: number;
  averageDuration: number; // in minutes
  breakTypes: string[];
  goalMet: boolean;
}

interface BreakSummary {
  totalBreakTime: number; // in minutes
  totalBreaksTaken: number;
  mostUsedBreakType: string;
  breakStreak: number; // consecutive days with at least 1 break
  dailyBreakGoal: number;
  daysGoalMet: number;
  totalDays: number;
  averageDailyBreaks: number;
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
        // Check if this is an analytics query
        if (queryParameters?.analytics === 'true') {
          return await getAnalytics(userId, queryParameters);
        }
        return await getBreakStats(userId, queryParameters);
      
      case 'POST':
        const sessionData = JSON.parse(event.body || '{}');
        return await createBreakSession(userId, sessionData);
      
      case 'PUT':
        const sessionId = pathParameters?.sessionId;
        if (!sessionId) {
          return createResponse(400, { error: 'Session ID required' });
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateBreakSession(userId, sessionId, updateData);
      
      case 'DELETE':
        const deleteSessionId = pathParameters?.sessionId;
        if (!deleteSessionId) {
          return createResponse(400, { error: 'Session ID required' });
        }
        return await deleteBreakSession(userId, deleteSessionId);
      
      default:
        return createResponse(405, { error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function getBreakStats(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const limit = parseInt(queryParams?.limit || '50');
    const startDate = queryParams?.startDate;
    const endDate = queryParams?.endDate;

    let command;
    
    if (startDate && endDate) {
      // Query by date range using GSI
      command = new QueryCommand({
        TableName: BREAKSTATS_TABLE,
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
        TableName: BREAKSTATS_TABLE,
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
    console.error('Error getting break stats:', error);
    return createResponse(500, { error: 'Failed to get break stats' });
  }
}

async function getAnalytics(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const timeRange = queryParams?.timeRange || 'last7days';
    const { startDate, endDate } = getDateRange(timeRange);

    // Query sessions within date range
    const command = new QueryCommand({
      TableName: BREAKSTATS_TABLE,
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
    const sessions = result.Items as BreakStatsSession[] || [];

    // Filter out sessions that are goal updates (isGoalUpdate flag or notes)
    const filtered = sessions.filter(s => !(s as any).isGoalUpdate);

    // Group sessions by date for analytics
    const sessionsByDate: Record<string, BreakStatsSession[]> = {};
    const dateRange = getDateArray(startDate, endDate);
    
    // Initialize all dates with empty arrays
    dateRange.forEach(date => {
      sessionsByDate[date] = [];
    });
    
    // Group actual sessions by date
    filtered.forEach(session => {
      if (sessionsByDate[session.date]) {
        sessionsByDate[session.date].push(session);
      }
    });

    // Get user's break goal (from most recent session)
    const latestSession = sessions
      .filter(s => s.breakGoal !== undefined && s.breakGoal !== null)
      .sort((a, b) => {
        const aTime = new Date((a as any).createdAt || a.startTime || a.date).getTime();
        const bTime = new Date((b as any).createdAt || b.startTime || b.date).getTime();
        return bTime - aTime;
      })[0];

    const dailyBreakGoal = latestSession?.breakGoal ?? 45; // Default 45 minutes

    // Calculate daily stats
    const dailyStats: DailyBreakStats[] = dateRange.map(date => {
      const daySessions = sessionsByDate[date];
      const totalDuration = daySessions.reduce((sum, session) => sum + session.duration, 0);
      const breaksTaken = daySessions.length;
      // Calculate average duration with proper precision (in minutes)
      const averageDuration = breaksTaken > 0 ? Math.round((totalDuration / 60 / breaksTaken) * 10) / 10 : 0;
      const breakTypes = [...new Set(daySessions.map(s => s.breakType))];
      const totalDurationMinutes = Math.round(totalDuration / 60);
      
      return {
        date,
        totalDuration: totalDurationMinutes,
        breaksTaken,
        averageDuration,
        breakTypes,
        goalMet: totalDurationMinutes >= dailyBreakGoal
      };
    });

    // Calculate totals and summary
    const totalBreakTime = dailyStats.reduce((sum, day) => sum + day.totalDuration, 0);
    const totalBreaksTaken = dailyStats.reduce((sum, day) => sum + day.breaksTaken, 0);
    
    // Find most used break type
    const breakTypeCounts: Record<string, number> = {};
    filtered.forEach(session => {
      breakTypeCounts[session.breakType] = (breakTypeCounts[session.breakType] || 0) + 1;
    });
    const mostUsedBreakType = Object.entries(breakTypeCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None';

    // Calculate break streak (consecutive days with at least 1 break)
    let breakStreak = 0;
    for (let i = dailyStats.length - 1; i >= 0; i--) {
      if (dailyStats[i].breaksTaken > 0) {
        breakStreak++;
      } else {
        break;
      }
    }

    const summary: BreakSummary = {
      totalBreakTime,
      totalBreaksTaken,
      mostUsedBreakType,
      breakStreak,
      dailyBreakGoal,
      daysGoalMet: dailyStats.filter(day => day.goalMet).length,
      totalDays: dailyStats.length,
      averageDailyBreaks: Math.round(totalBreaksTaken / dailyStats.length * 10) / 10
    };

    return createResponse(200, {
      timeRange: `${startDate} to ${endDate}`,
      dailyStats,
      summary
    });
  } catch (error) {
    console.error('Error getting break analytics:', error);
    return createResponse(500, { error: 'Failed to get break analytics' });
  }
}

async function createBreakSession(userId: string, sessionData: any): Promise<APIGatewayProxyResult> {
  if (!sessionData.duration || !sessionData.breakType) {
    return createResponse(400, { error: 'Duration and break type are required' });
  }

  try {
    const sessionId = uuidv4();
    const now = new Date().toISOString();
    const date = new Date(sessionData.startTime || now).toISOString().split('T')[0];
    
    const session: BreakStatsSession = {
      userId,
      sessionId,
      date,
      startTime: sessionData.startTime || now,
      endTime: sessionData.endTime,
      duration: sessionData.duration,
      breakType: sessionData.breakType,
      breakGoal: sessionData.breakGoal,
      breakSource: sessionData.breakSource,
      status: sessionData.status || 'completed',
      notes: sessionData.notes,
      createdAt: now,
      updatedAt: now
    };

    const command = new PutCommand({
      TableName: BREAKSTATS_TABLE,
      Item: session
    });

    await docClient.send(command);

    return createResponse(201, {
      message: 'Break session created successfully',
      session: session
    });
  } catch (error) {
    console.error('Error creating break session:', error);
    return createResponse(500, { error: 'Failed to create break session' });
  }
}

async function updateBreakSession(userId: string, sessionId: string, updateData: Partial<BreakStatsSession>): Promise<APIGatewayProxyResult> {
  try {
    // First, get the existing session
    const getCommand = new GetCommand({
      TableName: BREAKSTATS_TABLE,
      Key: { userId, sessionId }
    });

    const existingSession = await docClient.send(getCommand);
    if (!existingSession.Item) {
      return createResponse(404, { error: 'Break session not found' });
    }

    // Update the session
    const updatedSession: BreakStatsSession = {
      ...existingSession.Item as BreakStatsSession,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Update date if startTime changed
    if (updateData.startTime) {
      updatedSession.date = new Date(updateData.startTime).toISOString().split('T')[0];
    }

    const putCommand = new PutCommand({
      TableName: BREAKSTATS_TABLE,
      Item: updatedSession
    });

    await docClient.send(putCommand);

    return createResponse(200, updatedSession);
  } catch (error) {
    console.error('Error updating break session:', error);
    return createResponse(500, { error: 'Failed to update break session' });
  }
}

async function deleteBreakSession(userId: string, sessionId: string): Promise<APIGatewayProxyResult> {
  try {
    const command = new DeleteCommand({
      TableName: BREAKSTATS_TABLE,
      Key: { userId, sessionId }
    });

    await docClient.send(command);

    return createResponse(200, {
      message: 'Break session deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting break session:', error);
    return createResponse(500, { error: 'Failed to delete break session' });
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