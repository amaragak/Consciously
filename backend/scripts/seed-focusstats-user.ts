import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import { fromIni } from '@aws-sdk/credential-providers';
import { execSync } from 'child_process';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import focusStatsData from '../lambda/seed/focusstats/focusstats.json';

async function seedFocusStatsForUser(userId: string, environment: string = 'dev', profile: string = 'default') {
  const infraDir = path.resolve(__dirname, '../');
  
  try {
    console.log(`Seeding focus stats for user: ${userId} in environment: ${environment} with profile: ${profile}`);
    
    // Get the table name from stack outputs
    const stackId = `ConciouslyExtensionStack-${environment}`;
    const stackOutputsRaw = execSync(
      `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
      { cwd: infraDir }
    ).toString();
    const stackOutputs = JSON.parse(stackOutputsRaw);
    
    // Table name follows pattern: Focusstats{environment} (e.g., Focusstatsdev)
    const tableName = `Focusstats${environment}`;
    console.log(`Using table name: ${tableName}`);
    await seedToTable(userId, tableName, profile);
    
  } catch (error: any) {
    console.error('❌ Failed to seed focus stats:', error);
    process.exit(1);
  }
}

async function seedToTable(userId: string, tableName: string, profile: string) {
  const sessionsToSeed: any[] = [];
  
  // Process each day's sessions
  for (const dayData of focusStatsData) {
    const date = dayData.date;
    
    for (const session of dayData.sessions) {
      const sessionId = uuidv4();
      const createdAt = session.startTime;
      const updatedAt = session.endTime || session.startTime;
      
      const focusStatsSession = {
        userId: userId,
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
  
  console.log(`Prepared ${sessionsToSeed.length} sessions to seed`);
  
  // Initialize DynamoDB client
  const client = new DynamoDBClient({ 
    credentials: fromIni({ profile }),
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1'
  });
  const docClient = DynamoDBDocumentClient.from(client);
  
  // DynamoDB BatchWrite can only handle 25 items at a time
  const batchSize = 25;
  const batches = [];
  
  for (let i = 0; i < sessionsToSeed.length; i += batchSize) {
    batches.push(sessionsToSeed.slice(i, i + batchSize));
  }
  
  console.log(`Writing ${batches.length} batches to table ${tableName}...`);
  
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
      console.log(`✓ Successfully wrote batch ${i + 1}/${batches.length} (${batch.length} items)`);
    } catch (error) {
      console.error(`✗ Error writing batch ${i + 1}:`, error);
      throw error;
    }
  }
  
  console.log(`✅ Successfully seeded all ${sessionsToSeed.length} sessions to table ${tableName} for user ${userId}`);
}

// Parse command line arguments
function parseArgs() {
  let userId: string | undefined;
  let environment = 'dev';
  let profile = 'default';
  
  // Parse userId (required)
  const userIdIndex = process.argv.findIndex(arg => arg === '--userId');
  if (userIdIndex !== -1 && process.argv[userIdIndex + 1]) {
    userId = process.argv[userIdIndex + 1];
  } else {
    const userIdArg = process.argv.find(arg => arg.startsWith('--userId='));
    if (userIdArg) {
      userId = userIdArg.split('=')[1];
    }
  }
  
  // Parse environment
  const envArgIndex = process.argv.findIndex(arg => arg === '--environment');
  if (envArgIndex !== -1 && process.argv[envArgIndex + 1]) {
    environment = process.argv[envArgIndex + 1];
  } else {
    const envArg = process.argv.find(arg => arg.startsWith('--environment='));
    if (envArg) {
      environment = envArg.split('=')[1];
    }
  }
  
  // Parse profile
  const profileIndex = process.argv.findIndex(arg => arg === '--profile');
  if (profileIndex !== -1 && process.argv[profileIndex + 1]) {
    profile = process.argv[profileIndex + 1];
  } else if (process.env.AWS_PROFILE) {
    profile = process.env.AWS_PROFILE;
  } else {
    const profileArg = process.argv.find(arg => arg.startsWith('--profile='));
    if (profileArg) {
      profile = profileArg.split('=')[1];
    }
  }
  
  if (!userId) {
    console.error('❌ Error: --userId is required');
    console.log('\nUsage:');
    console.log('  npm run seed-focusstats-user -- --userId <your-user-id> [--environment dev] [--profile bz]');
    console.log('\nTo get your user ID:');
    console.log('  1. Open the app in your browser');
    console.log('  2. Open browser console (F12 or Cmd+Option+I)');
    console.log('  3. Run this command:');
    console.log('     (async () => { const { Auth } = await import("aws-amplify"); const session = await Auth.currentSession(); const token = session.getIdToken(); const payload = JSON.parse(atob(token.jwtToken.split(".")[1])); console.log("Your User ID:", payload.sub); })();');
    console.log('  4. Copy the User ID and use it in the command above');
    console.log('\nAlternative: Check Cognito User Pool in AWS Console or use:');
    console.log('  aws cognito-idp list-users --user-pool-id <pool-id> --profile <profile>');
    process.exit(1);
  }
  
  return { userId, environment, profile };
}

if (require.main === module) {
  const { userId, environment, profile } = parseArgs();
  seedFocusStatsForUser(userId, environment, profile);
}

export { seedFocusStatsForUser };

