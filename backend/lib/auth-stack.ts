import * as cdk from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { appName } from './backend-stack';
import { BackendStackProps } from './backend-stack';
import { Construct } from 'constructs';
import * as path from 'path';

type AuthStackProps = BackendStackProps & {
  usersTableName: string;
  lambdaRole: iam.IRole;
}

export function createAuthStack(scope: Construct, props: AuthStackProps) {
  const { environment, usersTableName, lambdaRole } = props;

  function createLambda(scope: Construct, name: string) {
    return new lambda.Function(scope, `${name}Lambda`, {
      functionName: `${appName.toLowerCase()}-${name}-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, `../lambda/auth/${name}`)),
      role: lambdaRole,
      environment: {
        USERS_TABLE: usersTableName,
      },
    });
  }

  const postAuthentication = createLambda(scope, 'post-authentication');
  const preSignUp = createLambda(scope, 'pre-signup');
  const createAuthChallenge = createLambda(scope, 'create-auth-challenge');
  const defineAuthChallenge = createLambda(scope, 'define-auth-challenge');
  const verifyAuthChallengeResponse = createLambda(scope, 'verify-auth-challenge-response');

  // User Pool and client
  const userPool = new cognito.UserPool(scope, 'users', {
    standardAttributes: { email: { required: true, mutable: true } },
    customAttributes: {
      authChallenge: new cognito.StringAttribute({ mutable: true }),
    },
    passwordPolicy: {
      requireDigits: false,
      requireUppercase: false,
      requireSymbols: false,
    },
    accountRecovery: cognito.AccountRecovery.NONE,
    selfSignUpEnabled: true,
    signInAliases: { email: true },
    lambdaTriggers: {
      preSignUp,
      createAuthChallenge,
      defineAuthChallenge,
      verifyAuthChallengeResponse,
      postAuthentication,
    },
    removalPolicy: cdk.RemovalPolicy.DESTROY,
  })

  postAuthentication.role?.attachInlinePolicy(
    new iam.Policy(scope, 'allowConfirmingUser', {
      statements: [
        new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          actions: ['cognito-idp:AdminUpdateUserAttributes'],
          resources: [userPool.userPoolArn],
        }),
      ],
    })
  )

  const userPoolClient = userPool.addClient('webAppClient', {
    authFlows: { custom: true },
  })

  const authApi = new apigateway.RestApi(scope, 'authApi', {
    endpointConfiguration: { types: [apigateway.EndpointType.REGIONAL] },
    defaultCorsPreflightOptions: { allowOrigins: ['*'] },
    deployOptions: { stageName: 'dev' },
  })

  const signIn = createLambda(scope, 'signin')
    .addEnvironment('SES_FROM_ADDRESS', 'alexmaragakis@hotmail.co.uk')
    .addEnvironment('USER_POOL_ID', userPool.userPoolId)

  signIn.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['ses:SendEmail'],
      resources: ['*'],
    })
  )
  signIn.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['cognito-idp:AdminUpdateUserAttributes'],
      resources: [userPool.userPoolArn],
    })
  )

  const signInMethod = new apigateway.LambdaIntegration(signIn)
  authApi.root.addMethod('POST', signInMethod)

  return {
    userPool,
    userPoolClient,
    authApi,
  }
}
