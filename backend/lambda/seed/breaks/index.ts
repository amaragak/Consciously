import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { handleSeedEvent } from '../utils/seed-utils';
import { parseCsvToObjects, getFilePath, convertBreakFromCsvToAugmented } from '../../utils/csv-parser';
import { BreakFromCsv } from '../../api-types';

export const handler = async (event: CloudFormationCustomResourceEvent): Promise<void> => {
  const tableName = process.env.BREAKS_TABLE!;
  
  if (event.RequestType === 'Create') {
    try {
      // Parse CSV file to BreakFromCsv objects
      const csvBreaks = parseCsvToObjects<BreakFromCsv>(getFilePath('breaks.csv'));
      
      // Convert to augmented format
      const augmentedBreaks = csvBreaks.map(convertBreakFromCsvToAugmented);
      
      // Seed the table with augmented data
      await handleSeedEvent(event, tableName, augmentedBreaks);
      
      console.log(`Successfully parsed ${csvBreaks.length} breaks from CSV and seeded to table`);
    } catch (error) {
      console.error('Error processing breaks CSV and seeding table:', error);
      throw error;
    }
  }
}; 