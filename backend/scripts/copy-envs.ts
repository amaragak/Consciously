import { execSync } from "child_process";
import path from "path";
import fs from 'fs';

export function copyEnvs() {
  const appName = 'ConciouslyExtension';
  const infraDir = path.resolve(__dirname, '../');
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
  const stackId = `ConciouslyExtensionStack-${environment}`;
  const profileIndex = process.argv.findIndex(arg => arg === '--profile');
  const profile = profileIndex !== -1 ? process.argv[profileIndex + 1] : 'default';
  const frontDir = path.resolve(__dirname, '../../frontend');

  const stackOutputsRaw = execSync(
    `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
    { cwd: infraDir }
  ).toString();
  const stackOutputs = JSON.parse(stackOutputsRaw);

  const apiUrl = stackOutputs.find((output: any) => output.OutputKey === `${appName}APIEndpoint${environment}`)?.OutputValue;
  const userPoolId = stackOutputs.find((output: any) => output.OutputKey === `${appName}UserPoolId${environment}`)?.OutputValue;
  const userPoolClientId = stackOutputs.find((output: any) => output.OutputKey === `${appName}UserPoolClientId${environment}`)?.OutputValue;
  const mediaUrl = stackOutputs.find((output: any) => output.OutputKey === `${appName}MediaUrl${environment}`)?.OutputValue;

  if (!apiUrl || !userPoolId || !userPoolClientId) {
    throw new Error(`Missing stack output(s): ${appName}APIEndpoint${environment}, ${appName}UserPoolId${environment}, or ${appName}UserPoolClientId${environment}`);
  }

  fs.writeFileSync(path.join(frontDir, '.env'), `
VITE_API_URL=${apiUrl}
VITE_REGION=eu-west-1
VITE_USER_POOL_ID=${userPoolId}
VITE_USER_POOL_CLIENT_ID=${userPoolClientId}
VITE_MANDATORY_SIGN_IN=false
VITE_MEDIA_URL=${mediaUrl || ''}
  `);

//   fs.writeFileSync(path.join(frontDir, '.env'), `
// NEXT_PUBLIC_API_URL=${apiUrl}
// NEXT_PUBLIC_REGION=eu-west-1
// NEXT_PUBLIC_USER_POOL_ID=${userPoolId}
// NEXT_PUBLIC_USER_POOL_CLIENT_ID=${userPoolClientId}
// NEXT_PUBLIC_MANDATORY_SIGN_IN=false
// NEXT_PUBLIC_MEDIA_URL=${mediaUrl || ''}
//   `);

  return {
    apiUrl,
    userPoolId,
    userPoolClientId,
    mediaUrl,
  }
}

if (require.main === module) {
  console.log('Copying envs...');
  copyEnvs();
}
