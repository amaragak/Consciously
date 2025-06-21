import { execSync } from 'child_process';
import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront';
import { fromIni } from '@aws-sdk/credential-providers';
import path from 'path';
import fs from 'fs';

const appName = 'ConciouslyExtension';

const profileIndex = process.argv.findIndex(arg => arg === '--profile');
const profile = profileIndex !== -1 ? process.argv[profileIndex + 1] : 'default';

// const rootDir = path.resolve(__dirname, '../../');
const frontDir = path.resolve(__dirname, '../../frontend');
const infraDir = path.resolve(__dirname, '../');

// Get environment from command-line arguments or default to 'dev'
const environment = process.argv.find(arg => arg.startsWith('--environment'))?.split('=')[1] || 'dev'

export async function deployFront() {
  try {
    console.log('Reading stack outputs...');
    const stackId = `ConciouslyExtensionStack-${environment}`;
    const stackOutputsRaw = execSync(
      `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
      { cwd: infraDir }
    ).toString();
    const stackOutputs = JSON.parse(stackOutputsRaw);

    const apiUrl = stackOutputs.find((output: any) => output.OutputKey === `${appName}APIEndpoint`)?.OutputValue;
    const bucketName = stackOutputs.find((output: any) => output.OutputKey === `${appName}BucketName`)?.OutputValue;
    const distributionId = stackOutputs.find((output: any) => output.OutputKey === `${appName}DistributionId`)?.OutputValue;

    if (!apiUrl || !bucketName || !distributionId) {
      throw new Error(`Missing stack output(s): ${appName}APIEndpoint, ${appName}BucketName, or ${appName}DistributionId`);
    }

    fs.writeFileSync(path.join(frontDir, '.env'), `NEXT_PUBLIC_API_URL=${apiUrl}\n`);
    console.log(`✅ Wrote API URL to .env: ${apiUrl}`);

    console.log('Building frontend...');
    execSync('npx @opennextjs/aws@latest build', { cwd: frontDir, stdio: 'inherit' });

    const buildDir = path.join(frontDir, '.next');
    console.log(`Uploading to S3 bucket: ${bucketName}`);
    execSync(`aws s3 sync ${buildDir} s3://${bucketName} --delete --profile ${profile}`, { stdio: 'inherit' });

    console.log('Invalidating CloudFront cache...');
    const cloudFrontClient = new CloudFrontClient({ credentials: fromIni({ profile }), region: 'eu-west-1' });
    await cloudFrontClient.send(new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        CallerReference: Date.now().toString(),
        Paths: { Quantity: 1, Items: ['/*'] },
      },
    }));

    console.log('✅ Frontend deployed successfully!');
  } catch (err) {
    console.error('❌ Frontend deployment failed:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  console.log('Deploying frontend...');
  deployFront();
}
