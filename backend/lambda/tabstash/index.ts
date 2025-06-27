import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABSTASH_TABLE = process.env.TABSTASH_TABLE!;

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
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    // Get user ID from Cognito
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
        return await getTabs(userId);
      
      case 'POST':
        const tabData = JSON.parse(event.body || '{}');
        return await stashTab(userId, tabData);
      
      case 'PUT':
        const tabId = pathParameters?.tabId;
        if (!tabId) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ error: 'Tab ID required' })
          };
        }
        const updateData = JSON.parse(event.body || '{}');
        return await updateTab(userId, tabId, updateData);
      
      case 'DELETE':
        const deleteTabId = pathParameters?.tabId;
        if (!deleteTabId) {
          return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ error: 'Tab ID required' })
          };
        }
        return await deleteTab(userId, deleteTabId);
      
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

async function getTabs(userId: string): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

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
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        tabs: result.Items || [],
        count: result.Count || 0
      })
    };
  } catch (error) {
    console.error('Error getting tabs:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to get tabs' })
    };
  }
}

async function stashTab(userId: string, tabData: any): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  if (!tabData.title || !tabData.url) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Title and URL are required' })
    };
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

    return {
      statusCode: 201,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Tab stashed successfully',
        tab: tabItem
      })
    };
  } catch (error) {
    console.error('Error stashing tab:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to stash tab' })
    };
  }
}

async function updateTab(userId: string, tabId: string, updateData: any): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    // First, get the existing tab to ensure it belongs to the user
    const getCommand = new GetCommand({
      TableName: TABSTASH_TABLE,
      Key: { userId, tabId }
    });

    const existingTab = await docClient.send(getCommand);
    if (!existingTab.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Tab not found' })
      };
    }

    // Update the tab
    const updatedTab = {
      ...existingTab.Item,
      ...updateData,
      userId, // Ensure userId cannot be changed
      tabId   // Ensure tabId cannot be changed
    };

    const putCommand = new PutCommand({
      TableName: TABSTASH_TABLE,
      Item: updatedTab
    });

    await docClient.send(putCommand);

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Tab updated successfully',
        tab: updatedTab
      })
    };
  } catch (error) {
    console.error('Error updating tab:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to update tab' })
    };
  }
}

async function deleteTab(userId: string, tabId: string): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    const command = new DeleteCommand({
      TableName: TABSTASH_TABLE,
      Key: { userId, tabId },
      ConditionExpression: 'attribute_exists(userId)' // Ensure tab exists
    });

    await docClient.send(command);

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Tab deleted successfully'
      })
    };
  } catch (error: any) {
    console.error('Error deleting tab:', error);
    
    if (error.name === 'ConditionalCheckFailedException') {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Tab not found' })
      };
    }

    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to delete tab' })
    };
  }
} 