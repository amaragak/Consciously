import { execSync } from "child_process";
import path from "path";
import fs from 'fs';

export function copyEnvs(environment?: string, profile?: string) {
  const appName = 'ConciouslyExtension';
  const infraDir = path.resolve(__dirname, '../');
  
  // Use provided parameters, or parse from process.argv if not provided
  if (!environment) {
    const envArgIndex = process.argv.findIndex(arg => arg === '--environment');
    if (envArgIndex !== -1) {
      if (process.argv[envArgIndex + 1] && !process.argv[envArgIndex + 1].startsWith('--')) {
        environment = process.argv[envArgIndex + 1];
      }
    } else {
      const envArg = process.argv.find(arg => arg.startsWith('--environment='));
      if (envArg) {
        environment = envArg.split('=')[1];
      } else {
        environment = 'dev'; // default
      }
    }
  }
  
  if (!profile) {
    const profileIndex = process.argv.findIndex(arg => arg === '--profile');
    if (profileIndex !== -1 && process.argv[profileIndex + 1] && !process.argv[profileIndex + 1].startsWith('--')) {
      profile = process.argv[profileIndex + 1];
    } else if (process.env.AWS_PROFILE) {
      profile = process.env.AWS_PROFILE;
    } else {
      profile = 'default';
    }
  }
  
  const stackId = `ConciouslyExtensionStack-${environment}`;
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
  const mediaBucketName = stackOutputs.find((output: any) => output.OutputKey === `${appName}MediaBucketName${environment}`)?.OutputValue;
  const mediaDistributionId = stackOutputs.find((output: any) => output.OutputKey === `${appName}MediaDistributionId${environment}`)?.OutputValue;
  const distributionId = stackOutputs.find((output: any) => output.OutputKey === `${appName}DistributionId${environment}`)?.OutputValue;
  const bucketName = stackOutputs.find((output: any) => output.OutputKey === `${appName}WebAppBucketName${environment}`)?.OutputValue;

  const missingVars = [];
  if (!apiUrl) missingVars.push(`${appName}APIEndpoint${environment}`);
  if (!userPoolId) missingVars.push(`${appName}UserPoolId${environment}`);
  if (!userPoolClientId) missingVars.push(`${appName}UserPoolClientId${environment}`);
  if (!distributionId) missingVars.push(`${appName}DistributionId${environment}`);
  if (!mediaUrl) missingVars.push(`${appName}MediaUrl${environment}`);
  if (!mediaBucketName) missingVars.push(`${appName}MediaBucketName${environment}`);
  if (!mediaDistributionId) missingVars.push(`${appName}MediaDistributionId${environment}`);
  if (!bucketName) missingVars.push(`${appName}WebAppBucketName${environment}`);

  if (missingVars.length > 0) {
    throw new Error(`Missing stack output(s): ${missingVars.join(', ')}`);
  }

  // Read Claude API key from environment variable (or use default)
  const claudeApiKey = process.env.VITE_CLAUDE_API_KEY || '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';

  const envs = `
VITE_API_URL=${apiUrl}
VITE_REGION=eu-west-1
VITE_USER_POOL_ID=${userPoolId}
VITE_USER_POOL_CLIENT_ID=${userPoolClientId}
VITE_MANDATORY_SIGN_IN=false
VITE_MEDIA_URL=${mediaUrl}
VITE_MEDIA_BUCKET_NAME=${mediaBucketName}
VITE_MEDIA_DISTRIBUTION_ID=${mediaDistributionId}
VITE_CLAUDE_API_KEY=${claudeApiKey}
  `;

  fs.writeFileSync(path.join(frontDir, 'popup-extension/.env'), envs);
  fs.writeFileSync(path.join(frontDir, 'fullpage-extension/.env'), envs);
  fs.writeFileSync(path.join(frontDir, 'webapp/.env'), envs.replace(/VITE_/g, 'NEXT_PUBLIC_'));

  return {
    apiUrl,
    userPoolId,
    userPoolClientId,
    mediaUrl,
    mediaBucketName,
    mediaDistributionId,
    distributionId,
    bucketName,
  }
}

if (require.main === module) {
  console.log('Copying envs...');
  copyEnvs();
}
