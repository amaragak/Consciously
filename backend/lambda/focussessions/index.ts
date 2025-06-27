import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const FOCUSSESSIONS_TABLE = process.env.FOCUSSESSIONS_TABLE!;

interface FocusSession {
  userId: string;
  sessionId: string;
  sessionType: 'focus' | 'break';
  startTime: string;
  endTime?: string;
  duration: number; // in seconds
  completed: boolean;
  selectedBreak?: string; // for break sessions
  activeTab: 'focus' | 'break';
  createdAt: string;
  updatedAt: string;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Unauthorized' })
      };
    }

    const method = event.httpMethod;
    const pathParameters = event.pathParameters;

    switch (method) {
      case 'GET':
        // Get sessions with optional date filtering
        const queryParams = event.queryStringParameters;
        return await getFocusSessions(userId, queryParams);
      
      case 'POST':
        const sessionData = JSON.parse(event.body || '{}');
        return await createFocusSession(userId, sessionData);
      
      case 'PUT':
        const sessionId = pathParameters?.sessionId;
        if (!sessionId) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ error: 'Session ID required' })
          };
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateFocusSession(userId, sessionId, updateData);
      
      default:
        return {
          statusCode: 405,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Method not allowed' })
        };
    }
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};

async function getFocusSessions(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    const limit = queryParams?.limit ? parseInt(queryParams.limit) : 50;
    const startDate = queryParams?.startDate;
    const endDate = queryParams?.endDate;

    let command;

    if (startDate) {
      // Query using GSI for date range
      command = new QueryCommand({
        TableName: FOCUSSESSIONS_TABLE,
        IndexName: 'userId-startTime-index',
        KeyConditionExpression: startDate && endDate 
          ? 'userId = :userId AND startTime BETWEEN :startDate AND :endDate'
          : 'userId = :userId AND startTime >= :startDate',
        ExpressionAttributeValues: {
          ':userId': userId,
          ':startDate': startDate,
          ...(endDate && { ':endDate': endDate })
        },
        Limit: limit,
        ScanIndexForward: false // Get newest first
      });
    } else {
      // Query by userId only
      command = new QueryCommand({
        TableName: FOCUSSESSIONS_TABLE,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId
        },
        Limit: limit,
        ScanIndexForward: false
      });
    }

    const result = await docClient.send(command);
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        sessions: result.Items || [],
        count: result.Count || 0
      })
    };
  } catch (error) {
    console.error('Error getting focus sessions:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to get focus sessions' })
    };
  }
}

async function createFocusSession(userId: string, sessionData: any): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  if (!sessionData.sessionType || !sessionData.duration) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Session type and duration are required' })
    };
  }

  try {
    const sessionId = uuidv4();
    const now = new Date().toISOString();
    
    const session: FocusSession = {
      userId,
      sessionId,
      sessionType: sessionData.sessionType,
      startTime: sessionData.startTime || now,
      duration: sessionData.duration,
      completed: sessionData.completed || false,
      selectedBreak: sessionData.selectedBreak,
      activeTab: sessionData.activeTab || sessionData.sessionType,
      createdAt: now,
      updatedAt: now
    };

    const command = new PutCommand({
      TableName: FOCUSSESSIONS_TABLE,
      Item: session
    });

    await docClient.send(command);

    return {
      statusCode: 201,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Focus session created successfully',
        session: session
      })
    };
  } catch (error) {
    console.error('Error creating focus session:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to create focus session' })
    };
  }
}

async function updateFocusSession(userId: string, sessionId: string, updateData: any): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    // First, get the existing session
    const getCommand = new GetCommand({
      TableName: FOCUSSESSIONS_TABLE,
      Key: { userId, sessionId }
    });

    const existingSession = await docClient.send(getCommand);
    if (!existingSession.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Session not found' })
      };
    }

    // Update the session
    const updatedSession = {
      ...existingSession.Item,
      ...updateData,
      userId, // Ensure userId cannot be changed
      sessionId, // Ensure sessionId cannot be changed
      updatedAt: new Date().toISOString()
    };

    const putCommand = new PutCommand({
      TableName: FOCUSSESSIONS_TABLE,
      Item: updatedSession
    });

    await docClient.send(putCommand);

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Focus session updated successfully',
        session: updatedSession
      })
    };
  } catch (error) {
    console.error('Error updating focus session:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to update focus session' })
    };
  }
} 