import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const FOCUSSESSIONS_TABLE = process.env.TABLE_NAME!;

interface FocusSession {
  userId: string;
  sessionId: string;
  startTime: string;
  endTime?: string;
  duration: number; // in seconds
  status: 'active' | 'completed' | 'interrupted';
  notes?: string;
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

    switch (method) {
      case 'GET':
        return await getFocusSessions(userId);
      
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

async function getFocusSessions(userId: string): Promise<APIGatewayProxyResult> {
  try {
    // Query by userId only
    const command = new QueryCommand({
      TableName: FOCUSSESSIONS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      },
      Limit: 50,
      ScanIndexForward: false
    });

    const result = await docClient.send(command);
    
    return createResponse(200, {
      sessions: result.Items || [],
      count: result.Count || 0
    });
  } catch (error) {
    console.error('Error getting focus sessions:', error);
    return createResponse(500, { error: 'Failed to get focus sessions' });
  }
}

async function createFocusSession(userId: string, sessionData: any): Promise<APIGatewayProxyResult> {
  if (!sessionData.sessionType || !sessionData.duration) {
    return createResponse(400, { error: 'Session type and duration are required' });
  }

  try {
    const sessionId = uuidv4();
    const now = new Date().toISOString();
    
    const session: FocusSession = {
      userId,
      sessionId,
      startTime: sessionData.startTime || now,
      duration: sessionData.duration,
      status: sessionData.status || 'active',
      notes: sessionData.notes,
      createdAt: now
    };

    const command = new PutCommand({
      TableName: FOCUSSESSIONS_TABLE,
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

async function updateFocusSession(userId: string, sessionId: string, updateData: Partial<FocusSession>): Promise<APIGatewayProxyResult> {
  try {
    // First, get the existing session
    const getCommand = new GetCommand({
      TableName: FOCUSSESSIONS_TABLE,
      Key: { userId, sessionId }
    });

    const existingSession = await docClient.send(getCommand);
    if (!existingSession.Item) {
      return createResponse(404, { error: 'Focus session not found' });
    }

    // Update the session
    const updatedSession: FocusSession = {
      ...existingSession.Item as FocusSession,
      endTime: updateData.endTime || existingSession.Item.endTime,
      status: updateData.status || existingSession.Item.status,
      notes: updateData.notes || existingSession.Item.notes
    };

    const putCommand = new PutCommand({
      TableName: FOCUSSESSIONS_TABLE,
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
      TableName: FOCUSSESSIONS_TABLE,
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