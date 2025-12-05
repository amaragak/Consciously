import { execSync } from 'child_process';
import path from 'path';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { fromIni } from '@aws-sdk/credential-providers';

export async function seedFocusStats() {
  const appName = 'ConciouslyExtension';
  const infraDir = path.resolve(__dirname, '../');
  
  // Parse environment argument
  let environment = 'dev'; // default
  const envArgIndex = process.argv.findIndex(arg => arg === '--environment');
  if (envArgIndex !== -1) {
    if (process.argv[envArgIndex + 1] && !process.argv[envArgIndex + 1].startsWith('--')) {
      environment = process.argv[envArgIndex + 1];
    }
  } else {
    const envArg = process.argv.find(arg => arg.startsWith('--environment='));
    if (envArg) {
      environment = envArg.split('=')[1];
    }
  }

  let profile = 'default';
  const profileIndex = process.argv.findIndex(arg => arg === '--profile');
  if (profileIndex !== -1 && process.argv[profileIndex + 1] && !process.argv[profileIndex + 1].startsWith('--')) {
    profile = process.argv[profileIndex + 1];
  } else if (process.env.AWS_PROFILE) {
    profile = process.env.AWS_PROFILE;
  }

  try {
    console.log(`Seeding focus stats for environment: ${environment} with profile: ${profile}`);
    
    // Get the Lambda function name from stack outputs
    const stackId = `ConciouslyExtensionStack-${environment}`;
    const stackOutputsRaw = execSync(
      `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
      { cwd: infraDir }
    ).toString();
    const stackOutputs = JSON.parse(stackOutputsRaw);

    // Find the seed Lambda function name
    // The Lambda name pattern is: SeedFocusstatsLambda{environment}
    const lambdaFunctionName = `SeedFocusstatsLambda${environment}`;
    
    console.log(`Invoking Lambda function: ${lambdaFunctionName}`);
    
    // Create CloudFormation Custom Resource event
    const event = {
      RequestType: 'Create',
      ResponseURL: 'https://httpbin.org/post', // Dummy URL, not actually used
      StackId: `arn:aws:cloudformation:us-east-1:123456789012:stack/${stackId}/uuid`,
      RequestId: `seed-request-${Date.now()}`,
      ResourceType: 'Custom::SeedFocusstats',
      LogicalResourceId: 'SeedFocusstatsCustomResource',
      PhysicalResourceId: 'seed-focusstats',
      ResourceProperties: {
        forceSeed: 'true'
      }
    };

    const lambdaClient = new LambdaClient({ 
      credentials: fromIni({ profile }),
      region: process.env.CDK_DEFAULT_REGION || 'us-east-1'
    });

    const command = new InvokeCommand({
      FunctionName: lambdaFunctionName,
      InvocationType: 'RequestResponse',
      Payload: JSON.stringify(event)
    });

    const response = await lambdaClient.send(command);
    
    if (response.FunctionError) {
      const errorPayload = JSON.parse(new TextDecoder().decode(response.Payload || new Uint8Array()));
      console.error('❌ Lambda function error:', errorPayload);
      throw new Error(`Lambda function error: ${errorPayload.errorMessage}`);
    }

    const result = new TextDecoder().decode(response.Payload || new Uint8Array());
    console.log('✅ Seed Lambda invoked successfully');
    console.log('Response:', result);
    
  } catch (err: any) {
    console.error('❌ Failed to seed focus stats:', err);
    
    if (err.message?.includes('ResourceNotFoundException')) {
      console.log('\n💡 Tip: The seed Lambda may not exist yet. Try deploying the backend stack first:');
      console.log(`   npm run deploy-back -- --environment ${environment} --profile ${profile}`);
    }
    
    process.exit(1);
  }
}

if (require.main === module) {
  console.log('Seeding focus stats...');
  seedFocusStats();
}

