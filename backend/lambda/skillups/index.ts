import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';
import { createResponse } from '../utils/cors';

const dynamoDB = new DynamoDB.DocumentClient();
const SKILLUPS_TABLE = process.env.SKILLUPS_TABLE!;
const BREAKS_TABLE = process.env.BREAKS_TABLE!;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    // Handle OPTIONS request for CORS
    if (event.httpMethod === 'OPTIONS') {
      return createResponse(200, {});
    }

    switch (event.httpMethod) {
      case 'GET':
        return await getSkillUps(event);
      case 'POST':
        return await createSkillUp(event);
      case 'PUT':
        return await updateSkillUp(event);
      case 'DELETE':
        return await deleteSkillUp(event);
      default:
        return createResponse(400, { message: 'Unsupported HTTP method' });
    }
  } catch (error) {
    console.error('Error:', error);
    return createResponse(500, { message: 'Internal server error' });
  }
};

async function getSkillUps(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const skillUpId = event.pathParameters?.skillUpId;
  const breakId = event.queryStringParameters?.breakId;
  
  if (skillUpId) {
    const result = await dynamoDB.get({
      TableName: SKILLUPS_TABLE,
      Key: { skillUpId },
    }).promise();

    if (!result.Item) {
      return createResponse(404, { message: 'SkillUp not found' });
    }

    return createResponse(200, result.Item);
  }

  if (breakId) {
    // Verify break exists
    const breakResult = await dynamoDB.get({
      TableName: BREAKS_TABLE,
      Key: { breakId },
    }).promise();

    if (!breakResult.Item) {
      return createResponse(404, { message: 'Break not found' });
    }

    const result = await dynamoDB.query({
      TableName: SKILLUPS_TABLE,
      IndexName: 'breakId-index',
      KeyConditionExpression: 'breakId = :breakId',
      ExpressionAttributeValues: {
        ':breakId': breakId,
      },
    }).promise();

    return createResponse(200, result.Items);
  }

  const result = await dynamoDB.scan({
    TableName: SKILLUPS_TABLE,
  }).promise();

  return createResponse(200, result.Items);
}

async function createSkillUp(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const skillUpData = JSON.parse(event.body || '{}');
  
  if (!skillUpData.breakId || !skillUpData.title || !skillUpData.description) {
    return createResponse(400, { message: 'breakId, title, and description are required' });
  }

  // Verify break exists
  const breakResult = await dynamoDB.get({
    TableName: BREAKS_TABLE,
    Key: { breakId: skillUpData.breakId },
  }).promise();

  if (!breakResult.Item) {
    return createResponse(404, { message: 'Break not found' });
  }

  const skillUpId = `skillup_${Date.now()}`;
  const skillUpItem = {
    ...skillUpData,
    skillUpId,
    createdAt: new Date().toISOString(),
  };

  await dynamoDB.put({
    TableName: SKILLUPS_TABLE,
    Item: skillUpItem,
  }).promise();

  return createResponse(201, skillUpItem);
}

async function updateSkillUp(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const skillUpId = event.pathParameters?.skillUpId;
  const updates = JSON.parse(event.body || '{}');

  if (!skillUpId) {
    return createResponse(400, { message: 'skillUpId is required' });
  }

  // Verify skillUp exists
  const existingSkillUp = await dynamoDB.get({
    TableName: SKILLUPS_TABLE,
    Key: { skillUpId },
  }).promise();

  if (!existingSkillUp.Item) {
    return createResponse(404, { message: 'SkillUp not found' });
  }

  const updateExpression = 'set ' + Object.keys(updates)
    .map(key => `#${key} = :${key}`)
    .join(', ');
  
  const expressionAttributeNames = Object.keys(updates)
    .reduce((acc, key) => ({ ...acc, [`#${key}`]: key }), {});
  
  const expressionAttributeValues = Object.entries(updates)
    .reduce((acc, [key, value]) => ({ ...acc, [`:${key}`]: value }), {});

  await dynamoDB.update({
    TableName: SKILLUPS_TABLE,
    Key: { skillUpId },
    UpdateExpression: updateExpression,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
  }).promise();

  return createResponse(200, { message: 'SkillUp updated successfully' });
}

async function deleteSkillUp(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const skillUpId = event.pathParameters?.skillUpId;

  if (!skillUpId) {
    return createResponse(400, { message: 'skillUpId is required' });
  }

  // Verify skillUp exists
  const existingSkillUp = await dynamoDB.get({
    TableName: SKILLUPS_TABLE,
    Key: { skillUpId },
  }).promise();

  if (!existingSkillUp.Item) {
    return createResponse(404, { message: 'SkillUp not found' });
  }

  await dynamoDB.delete({
    TableName: SKILLUPS_TABLE,
    Key: { skillUpId },
  }).promise();

  return createResponse(200, { message: 'SkillUp deleted successfully' });
}
