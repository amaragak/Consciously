import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const SITEPREFERENCES_TABLE = process.env.SITEPREFERENCES_TABLE!;

interface SiteGroup {
  sites: string[];
  enabled: boolean;
}

interface SiteGroups {
  [key: string]: SiteGroup;
}

interface SitePreferences {
  userId: string;
  siteGroups: SiteGroups;
  blockerMode: 'blocker' | 'enabler';
  enabledSites: string[];
  updatedAt: string;
  createdAt: string;
}

const defaultSiteGroups: SiteGroups = {
  Social: { 
    sites: ['facebook.com', 'instagram.com', 'twitter.com', 'linkedin.com', 'reddit.com', 'tiktok.com'], 
    enabled: false 
  },
  Entertainment: { 
    sites: ['youtube.com', 'netflix.com', 'twitch.tv', 'hulu.com', 'disney.com'], 
    enabled: false 
  },
  News: { 
    sites: ['cnn.com', 'bbc.com', 'reuters.com', 'nytimes.com', 'washingtonpost.com'], 
    enabled: false 
  },
  Shopping: { 
    sites: ['amazon.com', 'ebay.com', 'etsy.com', 'walmart.com', 'target.com'], 
    enabled: false 
  },
  Gaming: { 
    sites: ['steam.com', 'twitch.tv', 'ign.com', 'gamespot.com', 'polygon.com'], 
    enabled: false 
  }
};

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

    switch (method) {
      case 'GET':
        return await getSitePreferences(userId);
      
      case 'POST':
      case 'PUT':
        const preferencesData = JSON.parse(event.body || '{}');
        return await updateSitePreferences(userId, preferencesData);
      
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

async function getSitePreferences(userId: string): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    const command = new GetCommand({
      TableName: SITEPREFERENCES_TABLE,
      Key: { userId }
    });

    const result = await docClient.send(command);
    
    if (!result.Item) {
      // Return default preferences if none exist
      const defaultPreferences: SitePreferences = {
        userId,
        siteGroups: defaultSiteGroups,
        blockerMode: 'blocker',
        enabledSites: ['github.com', 'stackoverflow.com'],
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(defaultPreferences)
      };
    }
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify(result.Item)
    };
  } catch (error) {
    console.error('Error getting site preferences:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to get site preferences' })
    };
  }
}

async function updateSitePreferences(userId: string, preferencesData: any): Promise<APIGatewayProxyResult> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };

  try {
    // Get existing preferences first
    const getCommand = new GetCommand({
      TableName: SITEPREFERENCES_TABLE,
      Key: { userId }
    });

    const existingResult = await docClient.send(getCommand);
    const existingPreferences = existingResult.Item;

    const now = new Date().toISOString();
    
    const updatedPreferences: SitePreferences = {
      userId,
      siteGroups: preferencesData.siteGroups || existingPreferences?.siteGroups || defaultSiteGroups,
      blockerMode: preferencesData.blockerMode || existingPreferences?.blockerMode || 'blocker',
      enabledSites: preferencesData.enabledSites || existingPreferences?.enabledSites || ['github.com', 'stackoverflow.com'],
      updatedAt: now,
      createdAt: existingPreferences?.createdAt || now
    };

    // Validate the data
    if (!['blocker', 'enabler'].includes(updatedPreferences.blockerMode)) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Invalid blocker mode' })
      };
    }

    const command = new PutCommand({
      TableName: SITEPREFERENCES_TABLE,
      Item: updatedPreferences
    });

    await docClient.send(command);

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        message: 'Site preferences updated successfully',
        preferences: updatedPreferences
      })
    };
  } catch (error) {
    console.error('Error updating site preferences:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Failed to update site preferences' })
    };
  }
} 