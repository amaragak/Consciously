const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient();
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event: any) => {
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
