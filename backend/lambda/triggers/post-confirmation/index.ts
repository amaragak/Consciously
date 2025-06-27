import { PostConfirmationTriggerEvent } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';

const dynamoDB = new DynamoDB.DocumentClient();
const USERS_TABLE = process.env.USERS_TABLE!;

export const handler = async (event: PostConfirmationTriggerEvent): Promise<PostConfirmationTriggerEvent> => {
  const { userName, request } = event;
  const { userAttributes } = request;

  const user = {
    userId: userName,
    email: userAttributes.email,
    emailVerified: userAttributes.email_verified === 'true',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await dynamoDB.put({
    TableName: USERS_TABLE,
    Item: user,
  }).promise();

  return event;
}; 