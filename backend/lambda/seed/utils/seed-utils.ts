import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import * as crypto from 'crypto';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export function generateConsistentId(name: string): string {
  // Create a hash of the name to ensure consistent IDs across deployments
  const hash = crypto.createHash('sha256').update(name).digest('hex');
  // Take first 32 characters to create a UUID-like string
  return hash.substring(0, 32);
}

export async function handleSeedEvent(
  event: CloudFormationCustomResourceEvent,
  tableName: string,
  items: any[]
): Promise<void> {
  if (event.RequestType === 'Create') {
    console.log(`Seeding ${items.length} items to table ${tableName}`);
    
    // DynamoDB BatchWrite can only handle 25 items at a time
    const batchSize = 25;
    const batches = [];
    
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      const writeRequests = batch.map(item => ({
        PutRequest: {
          Item: item
        }
      }));
      
      const command = new BatchWriteCommand({
        RequestItems: {
          [tableName]: writeRequests
        }
      });
      
      try {
        await docClient.send(command);
        console.log(`Successfully wrote batch ${i + 1}/${batches.length} (${batch.length} items)`);
      } catch (error) {
        console.error(`Error writing batch ${i + 1}:`, error);
        throw error;
      }
    }
    
    console.log(`Successfully seeded all ${items.length} items to table ${tableName}`);
  }
} 