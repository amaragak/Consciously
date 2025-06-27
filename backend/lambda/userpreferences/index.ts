import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const USERPREFERENCES_TABLE = process.env.USERPREFERENCES_TABLE!;

interface UserPreferences {
  userId: string;
  soundEnabled: boolean;
  volume: number;
  selectedSounds: any[];
  focusTime: number; // in seconds
  breakTime: number; // in seconds
  passiveStashing: boolean;
  expandedSoundCard: number | null;
  expandedGroups: { [key: string]: boolean };
  updatedAt: string;
  createdAt: string;
}

const defaultPreferences: Omit<UserPreferences, 'userId' | 'updatedAt' | 'createdAt'> = {
  soundEnabled: false,
  volume: 50,
  selectedSounds: [],
  focusTime: 25 * 60, // 25 minutes
  breakTime: 5 * 60,  // 5 minutes
  passiveStashing: false,
  expandedSoundCard: null,
  expandedGroups: {}
};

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

    switch (method) {
      case 'GET':
        return await getUserPreferences(userId);
      
      case 'POST':
      case 'PUT':
        const preferencesData = JSON.parse(event.body || '{}');
        return await updateUserPreferences(userId, preferencesData);
      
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

async function getUserPreferences(userId: string): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    const command = new GetCommand({
      TableName: USERPREFERENCES_TABLE,
      Key: { userId }
    });

    const result = await docClient.send(command);
    
    if (!result.Item) {
      const defaultUserPreferences: UserPreferences = {
        userId,
        ...defaultPreferences,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(defaultUserPreferences)
      };
    }
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify(result.Item)
    };
  } catch (error) {
    console.error('Error getting user preferences:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to get user preferences' })
    };
  }
}

async function updateUserPreferences(userId: string, preferencesData: any): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    const getCommand = new GetCommand({
      TableName: USERPREFERENCES_TABLE,
      Key: { userId }
    });

    const existingResult = await docClient.send(getCommand);
    const existingPreferences = existingResult.Item;

    const now = new Date().toISOString();
    
    const updatedPreferences: UserPreferences = {
      userId,
      soundEnabled: preferencesData.soundEnabled ?? existingPreferences?.soundEnabled ?? defaultPreferences.soundEnabled,
      volume: preferencesData.volume ?? existingPreferences?.volume ?? defaultPreferences.volume,
      selectedSounds: preferencesData.selectedSounds ?? existingPreferences?.selectedSounds ?? defaultPreferences.selectedSounds,
      focusTime: preferencesData.focusTime ?? existingPreferences?.focusTime ?? defaultPreferences.focusTime,
      breakTime: preferencesData.breakTime ?? existingPreferences?.breakTime ?? defaultPreferences.breakTime,
      passiveStashing: preferencesData.passiveStashing ?? existingPreferences?.passiveStashing ?? defaultPreferences.passiveStashing,
      expandedSoundCard: preferencesData.expandedSoundCard ?? existingPreferences?.expandedSoundCard ?? defaultPreferences.expandedSoundCard,
      expandedGroups: preferencesData.expandedGroups ?? existingPreferences?.expandedGroups ?? defaultPreferences.expandedGroups,
      updatedAt: now,
      createdAt: existingPreferences?.createdAt || now
    };

    const command = new PutCommand({
      TableName: USERPREFERENCES_TABLE,
      Item: updatedPreferences
    });

    await docClient.send(command);

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'User preferences updated successfully',
        preferences: updatedPreferences
      })
    };
  } catch (error) {
    console.error('Error updating user preferences:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to update user preferences' })
    };
  }
} 