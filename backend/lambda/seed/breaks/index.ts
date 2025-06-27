import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { handleSeedEvent } from '../utils/seed-utils';
import { convertToCamelCase } from '../../utils/csv-parser';
import breaksData from './breaks.json';

interface BreakFromJson {
  id: string;
  title: string;
  description: string;
  duration: string;
  mental_state: string | null;
  environment: string | null;
  energy_goal: string | null;
  sensory_preference: string | null;
  is_public: boolean;
  admin_created: boolean;
  created_at: string;
  updated_at: string;
  tags: string[] | null;
  user_id: string;
  video_url: string | null;
  video_source: string;
  mascot_url: string;
  videoUrl: string | null;
  videoSource: string;
  mascotUrl: string;
  audio_url: string | null;
}

export const handler = async (event: CloudFormationCustomResourceEvent): Promise<void> => {
  const tableName = process.env.TABLE_NAME!;
  
  if (event.RequestType === 'Create') {
    try {
      const breaksFromJson: BreakFromJson[] = breaksData;
      
      // Convert to camelCase and transform for DynamoDB
      const transformedBreaks = breaksFromJson.map(breakData => {
        const camelCaseData: any = {};
        
        // Convert all keys to camelCase
        Object.keys(breakData).forEach(key => {
          const camelKey = convertToCamelCase(key);
          camelCaseData[camelKey] = breakData[key as keyof BreakFromJson];
        });
        
        // Set breakId as the partition key (using the original id)
        camelCaseData.breakId = breakData.id;
        
        // Set userId as the sort key
        camelCaseData.userId = breakData.user_id;
        
        // Convert duration to number if it's a string
        if (typeof camelCaseData.duration === 'string') {
          const durationMatch = camelCaseData.duration.match(/(\d+)/);
          camelCaseData.duration = durationMatch ? parseInt(durationMatch[1], 10) : 5;
        }
        
        // Ensure tags is an array
        if (!Array.isArray(camelCaseData.tags)) {
          camelCaseData.tags = [];
        }
        
        return camelCaseData;
      });
      
      // Seed the table with transformed data
      await handleSeedEvent(event, tableName, transformedBreaks);
      
      console.log(`Successfully parsed ${transformedBreaks.length} breaks from JSON and seeded to table`);
    } catch (error) {
      console.error('Error processing breaks JSON and seeding table:', error);
      throw error;
    }
  }
}; 