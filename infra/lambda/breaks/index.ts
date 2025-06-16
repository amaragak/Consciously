import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';

const dynamoDB = new DynamoDB.DocumentClient();
const BREAKS_TABLE = process.env.BREAKS_TABLE!;
const USERS_TABLE = process.env.USERS_TABLE!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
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
        return {
          statusCode: 400,
          body: JSON.stringify({ message: 'Unsupported HTTP method' }),
        };
    }
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal server error' }),
    };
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
      return {
        statusCode: 404,
        body: JSON.stringify({ message: 'Break not found' }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify(result.Item),
    };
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

    return {
      statusCode: 200,
      body: JSON.stringify(result.Items),
    };
  }

  const result = await dynamoDB.scan({
    TableName: BREAKS_TABLE,
  }).promise();

  return {
    statusCode: 200,
    body: JSON.stringify(result.Items),
  };
}

async function createBreak(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const breakData = JSON.parse(event.body || '{}');
  
  if (!breakData.userId || !breakData.startTime || !breakData.endTime) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'userId, startTime, and endTime are required' }),
    };
  }

  // Verify user exists
  const userResult = await dynamoDB.get({
    TableName: USERS_TABLE,
    Key: { userId: breakData.userId },
  }).promise();

  if (!userResult.Item) {
    return {
      statusCode: 404,
      body: JSON.stringify({ message: 'User not found' }),
    };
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

  return {
    statusCode: 201,
    body: JSON.stringify(breakItem),
  };
}

async function updateBreak(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const breakId = event.pathParameters?.breakId;
  const updates = JSON.parse(event.body || '{}');

  if (!breakId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'breakId is required' }),
    };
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

  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Break updated successfully' }),
  };
}

async function deleteBreak(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const breakId = event.pathParameters?.breakId;

  if (!breakId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'breakId is required' }),
    };
  }

  await dynamoDB.delete({
    TableName: BREAKS_TABLE,
    Key: { breakId },
  }).promise();

  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Break deleted successfully' }),
  };
} 