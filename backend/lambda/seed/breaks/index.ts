import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { handleSeedEvent, generateConsistentId } from '../utils/seed-utils';
import breaksData from './breaks.json';

export const handler = async (event: CloudFormationCustomResourceEvent): Promise<void> => {
  const tableName = process.env.TABLE_NAME!;
  
  if (event.RequestType === 'Create') {
    try {
      // Transform JSON data for DynamoDB
      const transformedBreaks = breaksData.map((breakData: any) => {
        const breakId = generateConsistentId(breakData.breakName);
        
        // Convert duration string to number (extract minutes)
        let durationMinutes = 5; // default
        if (breakData.duration) {
          const durationMatch = breakData.duration.match(/(\d+)/);
          durationMinutes = durationMatch ? parseInt(durationMatch[1], 10) : 5;
        }
        
        // Parse tags from comma-separated string to array
        const tags = breakData.tags ? 
          breakData.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag.length > 0) : 
          [];
        
        // Convert boolean strings to actual booleans
        const isPublic = breakData.isPublic?.toLowerCase() === 'yes' || breakData.isPublic?.toLowerCase() === 'true';
        const adminCreated = breakData.adminCreated?.toLowerCase() === 'checked' || breakData.adminCreated?.toLowerCase() === 'true';
        
        // Create the transformed break object
        const transformedBreak = {
          // DynamoDB keys
          breakId: breakId,
          
          // Core break data
          title: breakData.breakName,
          description: breakData.description,
          duration: durationMinutes,
          breakType: breakData.breakType,
          
          // Mental state and environment
          mentalState: breakData.mentalState,
          environment: breakData.environment,
          energyGoal: breakData.energyGoal,
          sensoryPreference: breakData.sensoryPreference,
          
          // Metadata
          isPublic: isPublic,
          adminCreated: adminCreated,
          tags: tags,
          
          // Media URLs
          videoUrl: breakData.videoUrl || '',
          videoSource: breakData.videoSource || 'supabase',
          mascotUrl: breakData.mascotUrl || '',
          audioUrl: '', // Will be populated later if needed
          
          // Additional fields from TSV
          skillUpPillar: breakData.skillUpPillar,
          skillUpLevel: breakData.skillUpLevel,
          subPillar: breakData.subPillar,
          category: breakData.category,
          recording: breakData.recording,
          zone: breakData.zone,
          
          // Timestamps
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        return transformedBreak;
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