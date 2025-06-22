import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { copyEnvs } from './copy-envs';


export function deployBack() {
  const appName = 'ConciouslyExtension';
  const frontDir = path.resolve(__dirname, '../../frontend');
  const environment = process.argv.find(arg => arg.startsWith('--environment'))?.split('=')[1] || 'dev'
  const stackId = `ConciouslyExtensionStack-${environment}`; // e.g., ConciouslyWebsiteStack-dev or ConciouslyWebsiteStack-prod

  // Log the environment and stackId
  console.log(`Deploying CDK backend stack: ${stackId}...`);

  // Profile management (default to 'default' if no profile is provided)
  const profileIndex = process.argv.findIndex(arg => arg === '--profile');
  const profile = profileIndex !== -1 ? process.argv[profileIndex + 1] : 'default';

  const infraDir = path.resolve(__dirname, '../');

  try {
    console.log(`Deploying stack with profile: ${profile} and environment: ${environment}`);
    
    // Log the full command that is being executed
    const deployCommand = `npx cdk deploy ${stackId} --require-approval never --profile ${profile}`;
    console.log('Running command:', deployCommand);
    
    // Execute the deployment
    const result = execSync(deployCommand, {
      stdio: 'pipe', // Capture both stdout and stderr
      cwd: infraDir,
    });

    // Log the output
    console.log(result.toString());
    
    console.log('✅ Backend deployed successfully!');

    console.log('Reading stack outputs...');
    copyEnvs();
  } catch (err) {
    console.error('❌ Backend deployment failed:', err);
    
    if (err instanceof Error) {
      // Log the error message in case of failure
      console.error('Error message:', err.message);
    }
    
    process.exit(1);
  }
}

if (require.main === module) {
  console.log('Deploying backend...');
  deployBack();
}
