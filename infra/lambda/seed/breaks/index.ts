import { DynamoDB } from 'aws-sdk';
import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { breaks } from '../seed-data';

const dynamoDB = new DynamoDB.DocumentClient();
const BREAKS_TABLE = process.env.BREAKS_TABLE!;

export const handler = async (event: CloudFormationCustomResourceEvent): Promise<void> => {
  if (event.RequestType === 'Create' || event.RequestType === 'Update') {
    try {
      // Batch write items to DynamoDB
      const batchSize = 25; // DynamoDB batch write limit
      for (let i = 0; i < breaks.length; i += batchSize) {
        const batch = breaks.slice(i, i + batchSize);
        const params = {
          RequestItems: {
            [BREAKS_TABLE]: batch.map(breakItem => ({
              PutRequest: {
                Item: {
                  breakId: `break_${breakItem.id}`,
                  ...breakItem,
                  createdAt: new Date().toISOString(),
                },
              },
            })),
          },
        };

        await dynamoDB.batchWrite(params).promise();
      }
    } catch (error) {
      console.error('Error populating breaks table:', error);
      throw error;
    }
  }
}; 