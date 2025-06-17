import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';
import { createResponse } from '../utils/cors';

const dynamoDB = new DynamoDB.DocumentClient();
const BREAKS_TABLE = process.env.BREAKS_TABLE!;
const USERS_TABLE = process.env.USERS_TABLE!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    // Handle OPTIONS request for CORS
    if (event.httpMethod === 'OPTIONS') {
      return createResponse(200, {});
    }

    switch (event.httpMethod) {
      case 'GET':
        return await getBreaks(event);
      case 'POST':
        return await createBreak(event);
      case 'PUT':
        return await updateBreak(event);
      case 'DELETE':
        return await deleteBreak(event);
      default:
        return createResponse(400, { message: 'Unsupported HTTP method' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { message: 'Internal server error' });
  }
};

async function getBreaks(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const breakId = event.pathParameters?.breakId;
  const userId = event.queryStringParameters?.userId;
  
  if (breakId) {
    const result = await dynamoDB.get({
      TableName: BREAKS_TABLE,
      Key: { breakId },
    }).promise();

    if (!result.Item) {
      return createResponse(404, { message: 'Break not found' });
    }

    return createResponse(200, result.Item);
  }

  if (userId) {
    const result = await dynamoDB.query({
      TableName: BREAKS_TABLE,
      IndexName: 'userId-index',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    }).promise();

    return createResponse(200, result.Items);
  }

  const result = await dynamoDB.scan({
    TableName: BREAKS_TABLE,
  }).promise();

  return createResponse(200, result.Items);
}

async function createBreak(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const breakData = JSON.parse(event.body || '{}');
  
  if (!breakData.userId || !breakData.startTime || !breakData.endTime) {
    return createResponse(400, { message: 'userId, startTime, and endTime are required' });
  }

  // Verify user exists
  const userResult = await dynamoDB.get({
    TableName: USERS_TABLE,
    Key: { userId: breakData.userId },
  }).promise();

  if (!userResult.Item) {
    return createResponse(404, { message: 'User not found' });
  }

  const breakId = `break_${Date.now()}`;
  const breakItem = {
    ...breakData,
    breakId,
    createdAt: new Date().toISOString(),
  };

  await dynamoDB.put({
    TableName: BREAKS_TABLE,
    Item: breakItem,
  }).promise();

  return createResponse(201, breakItem);
}

async function updateBreak(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const breakId = event.pathParameters?.breakId;
  const updates = JSON.parse(event.body || '{}');

  if (!breakId) {
    return createResponse(400, { message: 'breakId is required' });
  }

  const updateExpression = 'set ' + Object.keys(updates)
    .map(key => `#${key} = :${key}`)
    .join(', ');
  
  const expressionAttributeNames = Object.keys(updates)
    .reduce((acc, key) => ({ ...acc, [`#${key}`]: key }), {});
  
  const expressionAttributeValues = Object.entries(updates)
    .reduce((acc, [key, value]) => ({ ...acc, [`:${key}`]: value }), {});

  await dynamoDB.update({
    TableName: BREAKS_TABLE,
    Key: { breakId },
    UpdateExpression: updateExpression,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
  }).promise();

  return createResponse(200, { message: 'Break updated successfully' });
}

async function deleteBreak(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const breakId = event.pathParameters?.breakId;

  if (!breakId) {
    return createResponse(400, { message: 'breakId is required' });
  }

  await dynamoDB.delete({
    TableName: BREAKS_TABLE,
    Key: { breakId },
  }).promise();

  return createResponse(200, { message: 'Break deleted successfully' });
} 