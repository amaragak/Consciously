import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { createResponse } from '../utils/cors';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABSTASH_TABLE = process.env.TABLE_NAME!;

interface TabStashItem {
  userId: string;
  tabId: string;
  title: string;
  url: string;
  favicon?: string;
  stashedAt: string;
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
        return await getTabs(userId);
      
      case 'POST':
        const tabData = JSON.parse(event.body || '{}');
        return await stashTab(userId, tabData);
      
      case 'PUT':
        const tabId = pathParameters?.tabId;
        if (!tabId) {
          return createResponse(400, { error: 'Tab ID required' });
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateTab(userId, tabId, updateData);
      
      case 'DELETE':
        const deleteTabId = pathParameters?.tabId;
        if (!deleteTabId) {
          return createResponse(400, { error: 'Tab ID required' });
        }
        return await deleteTab(userId, deleteTabId);
      
      default:
        return createResponse(405, { error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function getTabs(userId: string): Promise<APIGatewayProxyResult> {
  try {
    const command = new QueryCommand({
      TableName: TABSTASH_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      },
      ScanIndexForward: false // Get newest first
    });

    const result = await docClient.send(command);
    
    return createResponse(200, {
      tabs: result.Items || [],
      count: result.Count || 0
    });
  } catch (error) {
    console.error('Error getting tabs:', error);
    return createResponse(500, { error: 'Failed to get tabs' });
  }
}

async function stashTab(userId: string, tabData: any): Promise<APIGatewayProxyResult> {
  if (!tabData.title || !tabData.url) {
    return createResponse(400, { error: 'Title and URL are required' });
  }

  try {
    const tabId = uuidv4();
    const now = new Date().toISOString();
    
    const tabItem: TabStashItem = {
      userId,
      tabId,
      title: tabData.title,
      url: tabData.url,
      favicon: tabData.favicon,
      stashedAt: now,
      createdAt: now
    };

    const command = new PutCommand({
      TableName: TABSTASH_TABLE,
      Item: tabItem
    });

    await docClient.send(command);

    return createResponse(201, {
      message: 'Tab stashed successfully',
      tab: tabItem
    });
  } catch (error) {
    console.error('Error stashing tab:', error);
    return createResponse(500, { error: 'Failed to stash tab' });
  }
}

async function updateTab(userId: string, tabId: string, updateData: any): Promise<APIGatewayProxyResult> {
  try {
    // First, get the existing tab to ensure it belongs to the user
    const getCommand = new GetCommand({
      TableName: TABSTASH_TABLE,
      Key: { userId, tabId }
    });

    const existingTab = await docClient.send(getCommand);
    if (!existingTab.Item) {
      return createResponse(404, { error: 'Tab not found' });
    }

    // Update the tab with new data
    const updatedTab: TabStashItem = {
      ...existingTab.Item as TabStashItem,
      title: updateData.title || existingTab.Item.title,
      url: updateData.url || existingTab.Item.url,
      favicon: updateData.favicon || existingTab.Item.favicon,
      stashedAt: new Date().toISOString()
    };

    const command = new PutCommand({
      TableName: TABSTASH_TABLE,
      Item: updatedTab
    });

    await docClient.send(command);

    return createResponse(200, {
      message: 'Tab updated successfully',
      tab: updatedTab
    });
  } catch (error) {
    console.error('Error updating tab:', error);
    return createResponse(500, { error: 'Failed to update tab' });
  }
}

async function deleteTab(userId: string, tabId: string): Promise<APIGatewayProxyResult> {
  try {
    // First, check if the tab exists and belongs to the user
    const getCommand = new GetCommand({
      TableName: TABSTASH_TABLE,
      Key: { userId, tabId }
    });

    const existingTab = await docClient.send(getCommand);
    if (!existingTab.Item) {
      return createResponse(404, { error: 'Tab not found' });
    }

    const command = new DeleteCommand({
      TableName: TABSTASH_TABLE,
      Key: { userId, tabId }
    });

    await docClient.send(command);

    return createResponse(200, {
      message: 'Tab deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting tab:', error);
    return createResponse(500, { error: 'Failed to delete tab' });
  }
} 