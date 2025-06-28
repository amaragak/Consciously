import { deployBack } from "./deploy-back";
import { deployFront } from "./deploy-front";
import { execSync, exec } from 'child_process';
import path from 'path';

console.log('Deploying...');

const appName = 'ConciouslyExtension';

// Define paths
const frontendPath = path.join(__dirname, '../../frontend/webapp');  // Path to the frontend directory
const environment = process.argv.findIndex(arg => arg.startsWith('--environment')) !== -1 
  ? process.argv.find(arg => arg.startsWith('--environment'))?.split('=')[1] || 'dev'
  : 'dev';

const profileIndex = process.argv.findIndex(arg => arg === '--profile');
const profile = profileIndex !== -1 ? process.argv[profileIndex + 1] : 'default';
const infraDir = path.resolve(__dirname, '../');

let nextjsInfraDeployed = false;

// Function to run a command in a specific directory
const runCommand = (command: string, workingDir: string) => {
  return new Promise((resolve, reject) => {
    const process = exec(command, { cwd: workingDir }, (error: any, stdout: any, stderr: any) => {
      if (error) {
        console.error(`Error running command in ${workingDir}:`, error);
        reject(error);
      }
      if (stderr) {
        console.error(`stderr: ${stderr}`);
      }
      resolve(stdout);
    });

    // Log stdout
    process.stdout?.on('data', (data: any) => {
      console.log(data);
    });
  });
};

// Function to check if the stack is already deployed
const checkStackDeployed = () => {
  try {
    console.log('Reading stack outputs...');
    const stackId = `ConciouslyExtensionStack-${environment}`;
    const stackOutputsRaw = execSync(
      `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
      { cwd: infraDir }
    ).toString();
    const stackOutputs = JSON.parse(stackOutputsRaw);

    const apiUrl = stackOutputs.find((output: any) => output.OutputKey === `${appName}APIEndpoint`)?.OutputValue;
    const bucketName = stackOutputs.find((output: any) => output.OutputKey === `${appName}WebAppBucketName`)?.OutputValue;
    const distributionId = stackOutputs.find((output: any) => output.OutputKey === `${appName}DistributionId`)?.OutputValue;

    nextjsInfraDeployed = !(!apiUrl || !bucketName || !distributionId);
    console.log(`Stack deployment status: ${nextjsInfraDeployed ? 'Deployed' : 'Not deployed'}`);
    return nextjsInfraDeployed;
  } catch {
    console.log('Stack not found or not deployed');
    nextjsInfraDeployed = false;
    return false;
  }
};

// Main deployment function
async function deploy() {
  try {
    // Step 1: Always deploy backend first (CDK will handle the build during deployment)
    console.log('Deploying backend...');
    deployBack();
    
    // Step 2: Check if frontend infrastructure is deployed
    const isDeployed = checkStackDeployed();
    
    // Step 3: If frontend is already deployed, we can update it
    if (isDeployed) {
      console.log('Frontend infrastructure already deployed, updating...');
      await deployFront();
    } else {
      console.log('Frontend infrastructure will be deployed by CDK during backend deployment');
    }
    
  } catch (error) {
    console.error('Error during deployment process:', error);
    throw error;
  }
}

if (require.main === module) {
  deploy();
}
