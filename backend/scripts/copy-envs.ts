import { execSync } from "child_process";
import path from "path";
import fs from 'fs';

export function copyEnvs() {
  const appName = 'ConciouslyExtension';
  const infraDir = path.resolve(__dirname, '../');
  const environment = process.argv.find(arg => arg.startsWith('--environment'))?.split('=')[1] || 'dev'
  const stackId = `ConciouslyExtensionStack-${environment}`;
  const profileIndex = process.argv.findIndex(arg => arg === '--profile');
  const profile = profileIndex !== -1 ? process.argv[profileIndex + 1] : 'default';
  const frontDir = path.resolve(__dirname, '../../frontend');

  const stackOutputsRaw = execSync(
    `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
    { cwd: infraDir }
  ).toString();
  const stackOutputs = JSON.parse(stackOutputsRaw);

  const apiUrl = stackOutputs.find((output: any) => output.OutputKey === `${appName}APIEndpoint`)?.OutputValue;
  const authApiUrl = stackOutputs.find((output: any) => output.OutputKey === `${appName}AuthAPIEndpoint`)?.OutputValue;
  const bucketName = stackOutputs.find((output: any) => output.OutputKey === `${appName}BucketName`)?.OutputValue;
  const distributionId = stackOutputs.find((output: any) => output.OutputKey === `${appName}DistributionId`)?.OutputValue;
  const userPoolId = stackOutputs.find((output: any) => output.OutputKey === `${appName}UserPoolId`)?.OutputValue;
  const userPoolClientId = stackOutputs.find((output: any) => output.OutputKey === `${appName}UserPoolClientId`)?.OutputValue;

  if (!apiUrl || !bucketName || !distributionId || !userPoolId || !userPoolClientId) {
    throw new Error(`Missing stack output(s): ${appName}APIEndpoint, ${appName}BucketName, or ${appName}DistributionId`);
  }

  fs.writeFileSync(path.join(frontDir, 'extension/.env'), `
VITE_API_URL=${apiUrl}\n
VITE_AUTH_API_URL=${authApiUrl}\n
VITE_REGION=eu-west-1\n
VITE_USER_POOL_ID=${userPoolId}\n
VITE_USER_POOL_CLIENT_ID=${userPoolClientId}\n
VITE_MANDATORY_SIGN_IN=false\n
  `);

  fs.writeFileSync(path.join(frontDir, '.env'), `
NEXT_PUBLIC_API_URL=${apiUrl}\n
NEXT_PUBLIC_AUTH_API_URL=${authApiUrl}\n
NEXT_PUBLIC_REGION=eu-west-1\n
NEXT_PUBLIC_USER_POOL_ID=${userPoolId}\n
NEXT_PUBLIC_USER_POOL_CLIENT_ID=${userPoolClientId}\n
NEXT_PUBLIC_MANDATORY_SIGN_IN=false\n
  `);

  return {
    apiUrl,
    bucketName,
    distributionId,
    userPoolId,
    userPoolClientId,
  }
}

if (require.main === module) {
  console.log('Copying envs...');
  copyEnvs();
}
