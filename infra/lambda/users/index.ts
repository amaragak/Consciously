import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';

const dynamoDB = new DynamoDB.DocumentClient();
const USERS_TABLE = process.env.USERS_TABLE!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    switch (event.httpMethod) {
      case 'GET':
        return await getUsers(event);
      case 'POST':
        return await createUser(event);
      case 'PUT':
        return await updateUser(event);
      case 'DELETE':
        return await deleteUser(event);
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

async function getUsers(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.pathParameters?.userId;
  
  if (userId) {
    const result = await dynamoDB.get({
      TableName: USERS_TABLE,
      Key: { userId },
    }).promise();

    if (!result.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: 'User not found' }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify(result.Item),
    };
  }

  const result = await dynamoDB.scan({
    TableName: USERS_TABLE,
  }).promise();

  return {
    statusCode: 200,
    body: JSON.stringify(result.Items),
  };
}

async function createUser(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const user = JSON.parse(event.body || '{}');
  
  if (!user.userId || !user.email) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'userId and email are required' }),
    };
  }

  await dynamoDB.put({
    TableName: USERS_TABLE,
    Item: user,
  }).promise();

  return {
    statusCode: 201,
    body: JSON.stringify(user),
  };
}

async function updateUser(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.pathParameters?.userId;
  const updates = JSON.parse(event.body || '{}');

  if (!userId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'userId is required' }),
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
    TableName: USERS_TABLE,
    Key: { userId },
    UpdateExpression: updateExpression,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
  }).promise();

  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'User updated successfully' }),
  };
}

async function deleteUser(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const userId = event.pathParameters?.userId;

  if (!userId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'userId is required' }),
    };
  }

  await dynamoDB.delete({
    TableName: USERS_TABLE,
    Key: { userId },
  }).promise();

  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'User deleted successfully' }),
  };
} 