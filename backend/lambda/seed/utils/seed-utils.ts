import { DynamoDB } from 'aws-sdk';
import { CloudFormationCustomResourceEvent } from 'aws-lambda';

const dynamoDB = new DynamoDB.DocumentClient();

export async function seedTable(tableName: string, data: any[]): Promise<void> {
  if (data.length === 0) {
    console.log(`No data to seed for table: ${tableName}`);
    return;
  }

  // DynamoDB batch write limit is 25 items
  const batchSize = 25;
  
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    const writeRequests = batch.map(item => ({
      PutRequest: {
        Item: item
      }
    }));

    try {
      await dynamoDB.batchWrite({
        RequestItems: {
          [tableName]: writeRequests
        }
      }).promise();
      
      console.log(`Successfully seeded ${batch.length} items to table: ${tableName}`);
    } catch (error) {
      console.error(`Error seeding table ${tableName}:`, error);
      throw error;
    }
  }
  
  console.log(`Completed seeding ${data.length} items to table: ${tableName}`);
}

export async function handleSeedEvent(
  event: CloudFormationCustomResourceEvent,
  tableName: string,
  data: any[]
): Promise<void> {
  if (event.RequestType === 'Create') {
    try {
      await seedTable(tableName, data);
      console.log(`Successfully populated ${tableName}`);
    } catch (error) {
      console.error(`Error populating ${tableName}:`, error);
      throw error;
    }
  }
} 