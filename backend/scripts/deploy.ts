import { deployBack } from "./deploy-back";
import { deployFront } from "./deploy-front";
import { execSync, exec } from 'child_process';
import path from 'path';

console.log('Deploying...');

const appName = 'ConciouslyExtension';

// Define paths
const frontendPath = path.join(__dirname, '../../frontend');  // Path to the frontend directory
const environment = process.argv.find(arg => arg.startsWith('--environment'))?.split('=')[1] || 'dev'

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

// Function to build frontend first, then proceed with the next steps
const buildFrontendAndDeploy = async () => {
  try {
    console.log('Reading stack outputs...');
    const stackId = `ConciouslyExtensionStack-${environment}`;
    try {
      const stackOutputsRaw = execSync(
        `aws cloudformation describe-stacks --stack-name ${stackId} --query "Stacks[0].Outputs" --profile ${profile}`,
        { cwd: infraDir }
      ).toString();
      const stackOutputs = JSON.parse(stackOutputsRaw);
  
      const apiUrl = stackOutputs.find((output: any) => output.OutputKey === `${appName}APIEndpoint`)?.OutputValue;
      const bucketName = stackOutputs.find((output: any) => output.OutputKey === `${appName}BucketName`)?.OutputValue;
      const distributionId = stackOutputs.find((output: any) => output.OutputKey === `${appName}DistributionId`)?.OutputValue;
  
      nextjsInfraDeployed = !(!apiUrl || !bucketName || !distributionId);
    } catch {
      nextjsInfraDeployed = false;
    }

    if (!nextjsInfraDeployed) {
      // Step 1: Run build in the frontend directory
      console.log('Building the frontend...');
      await runCommand('npx @opennextjs/aws@latest build', frontendPath);
      console.log('Frontend build completed.');
    }

    // Step 2: Proceed with any other tasks (e.g., backend deployment)
    console.log('Proceeding with backend deployment...');
    deployBack();
    
  } catch (error) {
    console.error('Error during build and deployment process:', error);
  }
};

// Run the build and deployment process
async function deploy() {
  await buildFrontendAndDeploy();
  if (nextjsInfraDeployed) await deployFront();
}

if (require.main === module) {
  deploy();
}
