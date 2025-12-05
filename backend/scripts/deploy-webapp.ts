import { execSync } from 'child_process';
import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront';
import { fromIni } from '@aws-sdk/credential-providers';
import path from 'path';
import { copyEnvs } from './copy-envs';

export async function deployWebApp() {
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

  const stackId = `ConciouslyExtensionStack-${environment}`;
  let profile = 'default';
  const profileIndex = process.argv.findIndex(arg => arg === '--profile');
  if (profileIndex !== -1 && process.argv[profileIndex + 1] && !process.argv[profileIndex + 1].startsWith('--')) {
    profile = process.argv[profileIndex + 1];
  } else if (process.env.AWS_PROFILE) {
    profile = process.env.AWS_PROFILE;
  }

  const webAppDir = path.resolve(__dirname, '../../frontend/fullpage-extension');

  try {
    console.log('Getting stack outputs...');
    const stackOutputsRaw = execSync(
      `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
      { cwd: infraDir }
    ).toString();
    const stackOutputs = JSON.parse(stackOutputsRaw);

    const bucketKey = `${appName}WebAppBucketName${environment}`;
    const distributionKey = `${appName}DistributionId${environment}`;
    const urlKey = `${appName}WebAppUrl${environment}`;
    
    console.log(`Looking for output keys: ${bucketKey}, ${distributionKey}, ${urlKey}`);
    
    const bucketName = stackOutputs.find((output: any) => output.OutputKey === bucketKey)?.OutputValue;
    const distributionId = stackOutputs.find((output: any) => output.OutputKey === distributionKey)?.OutputValue;
    const webAppUrl = stackOutputs.find((output: any) => output.OutputKey === urlKey)?.OutputValue;

    console.log(`Found bucketName: ${bucketName}, distributionId: ${distributionId}, webAppUrl: ${webAppUrl}`);

    if (!bucketName || !distributionId) {
      console.log('Available output keys:', stackOutputs.map((o: any) => o.OutputKey).join(', '));
      throw new Error(`Missing stack output(s): ${!bucketName ? bucketKey : ''} ${!distributionId ? distributionKey : ''}`);
    }

    // Check if stack outputs are still using placeholder values
    if (bucketName === 'test' || distributionId === 'test') {
      throw new Error(
        `❌ Stack outputs are still using placeholder values ('test'). ` +
        `Please deploy the backend stack first to create the S3 bucket and CloudFront distribution:\n` +
        `  npm run deploy-back -- --environment ${environment} --profile ${profile}`
      );
    }

    console.log(`✅ Found bucket: ${bucketName}`);
    console.log(`✅ Found distribution: ${distributionId}`);

    console.log('Updating .env files...');
    copyEnvs(environment, profile);

    // Read Claude API key from environment variable (or use default)
    const claudeApiKey = process.env.VITE_CLAUDE_API_KEY || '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';

    console.log('Building web app...');
    execSync('npm install', { cwd: webAppDir, stdio: 'inherit' });
    execSync('npm run build:web', { 
      cwd: webAppDir, 
      stdio: 'inherit',
      env: {
        ...process.env,
        VITE_CLAUDE_API_KEY: claudeApiKey
      }
    });

    const buildDir = path.join(webAppDir, 'dist');
    console.log(`Uploading to S3 bucket: ${bucketName}`);
    execSync(`aws s3 sync ${buildDir} s3://${bucketName} --delete --profile ${profile}`, { stdio: 'inherit' });

    console.log('Invalidating CloudFront cache...');
    const cloudFrontClient = new CloudFrontClient({ credentials: fromIni({ profile }), region: process.env.CDK_DEFAULT_REGION || 'us-east-1' });
    await cloudFrontClient.send(new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        CallerReference: Date.now().toString(),
        Paths: { Quantity: 1, Items: ['/*'] },
      },
    }));

    console.log('✅ Web app deployed successfully!');
    if (webAppUrl) {
      console.log(`🌐 Web app is available at: ${webAppUrl}`);
    } else {
      console.log(`⚠️  Web app URL not found in stack outputs. Check CloudFront distribution manually.`);
    }
  } catch (err) {
    console.error('❌ Web app deployment failed:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  console.log('Deploying web app...');
  deployWebApp();
}

