import { CloudFormationCustomResourceEvent } from 'aws-lambda';
import { handleSeedEvent } from '../utils/seed-utils';
import { v4 as uuidv4 } from 'uuid';
import focusStatsData from './focusstats.json';

export const handler = async (event: CloudFormationCustomResourceEvent): Promise<void> => {
  const tableName = process.env.TABLE_NAME!;
  
  if (event.RequestType === 'Create') {
    try {
      // Get a test user ID - in production this would come from Cognito
      // For seeding, we'll use a consistent test user ID
      const testUserId = 'seed-user-focus-stats';
      
      const sessionsToSeed: any[] = [];
      
      // Process each day's sessions
      for (const dayData of focusStatsData) {
        const date = dayData.date;
        
        for (const session of dayData.sessions) {
          const sessionId = uuidv4();
          const createdAt = session.startTime;
          const updatedAt = session.endTime || session.startTime;
          
          const focusStatsSession = {
            userId: testUserId,
            sessionId: sessionId,
            date: date,
            startTime: session.startTime,
            endTime: session.endTime,
            duration: session.duration,
            status: session.status,
            timerSessionsStarted: session.timerSessionsStarted,
            sessionsResisted: session.sessionsResisted,
            focusGoal: session.focusGoal,
            notes: session.notes,
            taskId: session.taskId,
            createdAt: createdAt,
            updatedAt: updatedAt
          };
          
          sessionsToSeed.push(focusStatsSession);
        }
      }
      
      // Seed all sessions using the utility function
      await handleSeedEvent(event, tableName, sessionsToSeed);
      
      console.log(`Successfully seeded ${sessionsToSeed.length} focus stats sessions to table ${tableName}`);
    } catch (error) {
      console.error('Error seeding focus stats:', error);
      throw error;
    }
  }
};

