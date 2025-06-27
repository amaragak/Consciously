import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { copyEnvs } from './copy-envs';


export function deployBack() {
  const appName = 'ConciouslyExtension';
  const frontDir = path.resolve(__dirname, '../../frontend');
  
  // Debug: Log all arguments
  console.log('Process arguments:', process.argv);
  
  // Parse environment argument - handle both --environment=value and --environment value
  let environment = 'dev'; // default
  const envArgIndex = process.argv.findIndex(arg => arg === '--environment');
  if (envArgIndex !== -1) {
    // Check if next argument exists and doesn't start with --
    if (process.argv[envArgIndex + 1] && !process.argv[envArgIndex + 1].startsWith('--')) {
      environment = process.argv[envArgIndex + 1];
    }
  } else {
    // Try parsing as --environment=value format
    const envArg = process.argv.find(arg => arg.startsWith('--environment='));
    if (envArg) {
      environment = envArg.split('=')[1];
    }
  }
  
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
    const deployCommand = `npx cdk deploy ${stackId} --require-approval never --profile ${profile} -c environment=${environment}`;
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
