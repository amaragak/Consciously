import { Construct } from 'constructs';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import path from 'path';
import { appName } from './backend-stack';
import * as iam from 'aws-cdk-lib/aws-iam';

interface CreateAuthLambdaProps {
  name: string;
  environment: string;
  usersTableName: string;
  lambdaRole: iam.IRole;
}

export function createAuthLambda(scope: Construct, props: CreateAuthLambdaProps) {
  const { name, environment, usersTableName, lambdaRole } = props;
  const cleanName = name.replace('/', '-');

  return new lambdaNodejs.NodejsFunction(scope, `${cleanName}Lambda`, {
    functionName: `${appName.toLowerCase()}-${cleanName}-${environment}`,
    entry: path.join(__dirname, `../lambda/auth/${name}/index.ts`),
    handler: 'handler',
    environment: {
      USERS_TABLE: usersTableName,
    },
    role: lambdaRole,
  });
}

interface CreateLambdaProps {
  name: string;
  environment: string;
  environmentVariables: Record<string, string>;
  lambdaRole: iam.IRole;
}

export function createLamdba(scope: Construct, props: CreateLambdaProps) {
  const { name, environment, environmentVariables, lambdaRole } = props;
  const cleanName = name.replace('/', '-');

  return new lambdaNodejs.NodejsFunction(scope, `${cleanName}Lambda`, {
    functionName: `${appName.toLowerCase()}-${cleanName}-${environment}`,
    entry: path.join(__dirname, `../lambda/${name}/index.ts`),
    handler: 'handler',
    environment: environmentVariables,
    role: lambdaRole,
  });
}