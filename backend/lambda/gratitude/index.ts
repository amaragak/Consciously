import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const GRATITUDE_TABLE = process.env.TABLE_NAME!;

interface GratitudeEntry {
  userId: string;
  entryId: string;
  date: string; // YYYY-MM-DD format for easy querying
  gratitude1: string; // First gratitude statement
  gratitude2: string; // Second gratitude statement  
  gratitude3: string; // Third gratitude statement
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

// Helper function to convert backend format to frontend array format
function gratitudeEntryToArray(entry: GratitudeEntry): string[] {
  const gratitudes: string[] = [];
  if (entry.gratitude1 && entry.gratitude1.trim()) gratitudes.push(entry.gratitude1);
  if (entry.gratitude2 && entry.gratitude2.trim()) gratitudes.push(entry.gratitude2);
  if (entry.gratitude3 && entry.gratitude3.trim()) gratitudes.push(entry.gratitude3);
  return gratitudes;
}

// Helper function to convert frontend array format to backend format
function arrayToGratitudeEntry(userId: string, date: string, gratitudes: string[]): Partial<GratitudeEntry> {
  return {
    userId,
    date,
    gratitude1: gratitudes[0] || '',
    gratitude2: gratitudes[1] || '',
    gratitude3: gratitudes[2] || ''
  };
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
        if (pathParameters?.entryId) {
          return await getGratitudeEntry(userId, pathParameters.entryId);
        }
        return await getGratitudeEntries(userId, queryParameters);
      
      case 'POST':
        const entryData = JSON.parse(event.body || '{}');
        return await createGratitudeEntry(userId, entryData);
      
      case 'PUT':
        const entryId = pathParameters?.entryId;
        if (!entryId) {
          return createResponse(400, { error: 'Entry ID required' });
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateGratitudeEntry(userId, entryId, updateData);
      
      case 'DELETE':
        const deleteEntryId = pathParameters?.entryId;
        if (!deleteEntryId) {
          return createResponse(400, { error: 'Entry ID required' });
        }
        return await deleteGratitudeEntry(userId, deleteEntryId);
      
      default:
        return createResponse(405, { error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function getGratitudeEntries(userId: string, queryParams: any): Promise<APIGatewayProxyResult> {
  try {
    const limit = parseInt(queryParams?.limit || '50');
    const date = queryParams?.date; // Optional date filter
    const startDate = queryParams?.startDate;
    const endDate = queryParams?.endDate;

    let command;
    
    if (date) {
      // Get entries for a specific date
      command = new QueryCommand({
        TableName: GRATITUDE_TABLE,
        KeyConditionExpression: 'userId = :userId AND #date = :date',
        ExpressionAttributeNames: {
          '#date': 'date'
        },
        ExpressionAttributeValues: {
          ':userId': userId,
          ':date': date
        },
        Limit: limit
      });
    } else if (startDate && endDate) {
      // Get entries within a date range
      command = new QueryCommand({
        TableName: GRATITUDE_TABLE,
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
        ScanIndexForward: false // Most recent first
      });
    } else {
      // Get all entries for user
      command = new QueryCommand({
        TableName: GRATITUDE_TABLE,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId
        },
        Limit: limit,
        ScanIndexForward: false // Most recent first
      });
    }

    const result = await docClient.send(command);
    
    // Convert backend format to frontend-compatible format
    const entries = (result.Items || []).map((item: any) => ({
      date: item.date,
      gratitudes: gratitudeEntryToArray(item as GratitudeEntry)
    }));
    
    return createResponse(200, {
      entries,
      count: result.Count || 0
    });
  } catch (error) {
    console.error('Error getting gratitude entries:', error);
    return createResponse(500, { error: 'Failed to get gratitude entries' });
  }
}

async function getGratitudeEntry(userId: string, entryId: string): Promise<APIGatewayProxyResult> {
  try {
    const command = new GetCommand({
      TableName: GRATITUDE_TABLE,
      Key: { userId, entryId }
    });

    const result = await docClient.send(command);
    
    if (!result.Item) {
      return createResponse(404, { error: 'Gratitude entry not found' });
    }

    return createResponse(200, result.Item);
  } catch (error) {
    console.error('Error getting gratitude entry:', error);
    return createResponse(500, { error: 'Failed to get gratitude entry' });
  }
}

async function createGratitudeEntry(userId: string, entryData: any): Promise<APIGatewayProxyResult> {
  if (!entryData.date) {
    return createResponse(400, { error: 'Date is required' });
  }

  // Handle both formats: individual fields or gratitudes array
  let gratitude1 = '', gratitude2 = '', gratitude3 = '';
  
  if (entryData.gratitudes && Array.isArray(entryData.gratitudes)) {
    // Frontend array format
    gratitude1 = entryData.gratitudes[0] || '';
    gratitude2 = entryData.gratitudes[1] || '';
    gratitude3 = entryData.gratitudes[2] || '';
  } else {
    // Individual field format
    gratitude1 = entryData.gratitude1 || '';
    gratitude2 = entryData.gratitude2 || '';
    gratitude3 = entryData.gratitude3 || '';
  }

  // Check if at least one gratitude statement is provided
  const hasGratitude = gratitude1.trim() !== '' || gratitude2.trim() !== '' || gratitude3.trim() !== '';
  
  if (!hasGratitude) {
    return createResponse(400, { error: 'At least one gratitude statement is required' });
  }

  try {
    const entryId = uuidv4();
    const now = new Date().toISOString();
    
    const entry: GratitudeEntry = {
      userId,
      entryId,
      date: entryData.date, // Expected format: YYYY-MM-DD
      gratitude1,
      gratitude2,
      gratitude3,
      createdAt: now,
      updatedAt: now
    };

    const command = new PutCommand({
      TableName: GRATITUDE_TABLE,
      Item: entry
    });

    await docClient.send(command);

    return createResponse(201, {
      message: 'Gratitude entry created successfully',
      entry: entry
    });
  } catch (error) {
    console.error('Error creating gratitude entry:', error);
    return createResponse(500, { error: 'Failed to create gratitude entry' });
  }
}

async function updateGratitudeEntry(userId: string, entryId: string, updateData: Partial<GratitudeEntry>): Promise<APIGatewayProxyResult> {
  try {
    // First, get the existing entry
    const getCommand = new GetCommand({
      TableName: GRATITUDE_TABLE,
      Key: { userId, entryId }
    });

    const existingEntry = await docClient.send(getCommand);
    if (!existingEntry.Item) {
      return createResponse(404, { error: 'Gratitude entry not found' });
    }

    // Update the entry
    const updatedEntry: GratitudeEntry = {
      ...existingEntry.Item as GratitudeEntry,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Don't allow changing userId or entryId
    updatedEntry.userId = userId;
    updatedEntry.entryId = entryId;

    // Ensure gratitude fields are strings
    updatedEntry.gratitude1 = updatedEntry.gratitude1 || '';
    updatedEntry.gratitude2 = updatedEntry.gratitude2 || '';
    updatedEntry.gratitude3 = updatedEntry.gratitude3 || '';

    const putCommand = new PutCommand({
      TableName: GRATITUDE_TABLE,
      Item: updatedEntry
    });

    await docClient.send(putCommand);

    return createResponse(200, updatedEntry);
  } catch (error) {
    console.error('Error updating gratitude entry:', error);
    return createResponse(500, { error: 'Failed to update gratitude entry' });
  }
}

async function deleteGratitudeEntry(userId: string, entryId: string): Promise<APIGatewayProxyResult> {
  try {
    const deleteCommand = new DeleteCommand({
      TableName: GRATITUDE_TABLE,
      Key: { userId, entryId }
    });

    await docClient.send(deleteCommand);

    return createResponse(200, {
      message: 'Gratitude entry deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting gratitude entry:', error);
    return createResponse(500, { error: 'Failed to delete gratitude entry' });
  }
} 