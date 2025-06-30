import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient();
const docClient = DynamoDBDocumentClient.from(client);

export const handler = async (event: any) => {
  const { userAttributes } = event.request;

  await docClient.send(new PutCommand({
    TableName: process.env.USERS_TABLE,
    Item: {
      userId: event.userName,
      email: userAttributes.email,
      password: userAttributes.password,
      isAdmin: userAttributes.email === 'admin@example.com',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    }
  }));

  return event;
};
