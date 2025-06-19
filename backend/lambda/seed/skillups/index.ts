import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { handleSeedEvent } from '../utils/seed-utils';
import { skillUps } from '../seed-data';

export const handler = async (event: CloudFormationCustomResourceEvent): Promise<void> => {
  const tableName = process.env.SKILLUPS_TABLE!;
  await handleSeedEvent(event, tableName, skillUps);
}; 