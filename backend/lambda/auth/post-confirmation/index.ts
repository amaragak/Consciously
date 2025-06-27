import { PostConfirmationTriggerHandler } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';

const dynamoDB = new DynamoDB.DocumentClient();
const USERS_TABLE = process.env.USERS_TABLE!;

export const handler: PostConfirmationTriggerHandler = async (event) => {
  try {
    console.log('Post-confirmation trigger event:', JSON.stringify(event, null, 2));

    if (event.triggerSource === 'PostConfirmation_ConfirmSignUp') {
      const userId = event.request.userAttributes.sub;
      const email = event.request.userAttributes.email;
      const name = event.request.userAttributes.name || email.split('@')[0];

      // Create user record in DynamoDB
      const userItem = {
        userId,
        email,
        name,
        ...event.request.userAttributes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: true,
      };

      await dynamoDB.put({
        TableName: USERS_TABLE,
        Item: userItem,
      }).promise();

      console.log(`User ${userId} created successfully in DynamoDB`);
    }

    return event;
  } catch (error) {
    console.error('Error in post-confirmation trigger:', error);
    throw error;
  }
};
