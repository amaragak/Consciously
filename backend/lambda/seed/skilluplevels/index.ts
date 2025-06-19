import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { handleSeedEvent } from '../utils/seed-utils';
import { skillUpLevels } from '../seed-data';

export const handler = async (event: CloudFormationCustomResourceEvent): Promise<void> => {
  const tableName = process.env.SKILLUP_LEVELS_TABLE!;
  await handleSeedEvent(event, tableName, skillUpLevels);
}; 