import * as cdk from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import { appName } from './backend-stack';
import { BackendStackProps } from './backend-stack';
import { Construct } from 'constructs';
import * as path from 'path';
import * as ddb from 'aws-cdk-lib/aws-dynamodb';
import { createAuthLambda } from './utils';

type AuthStackProps = BackendStackProps & {
  usersTableName: string;
  lambdaRole: iam.IRole;
}

export function createAuthStack(scope: Construct, props: AuthStackProps) {
  const { environment, usersTableName, lambdaRole } = props;

  // const createAuthLambda = (name: string) => {
  //   return new lambdaNodejs.NodejsFunction(scope, `${name}Lambda`, {
  //     functionName: `${appName.toLowerCase()}-${name}-${environment}`,
  //     entry: path.join(__dirname, `../lambda/auth/${name}/index.ts`),
  //     handler: 'handler',
  //     environment: {
  //       USERS_TABLE: usersTableName,
  //     },
  //   });
  // }

  // const postAuthentication = createAuthLambda(scope, { name: 'post-authentication', environment, usersTableName, lambdaRole });
  const preSignUp = createAuthLambda(scope, { name: 'pre-signup', environment, usersTableName, lambdaRole });
  const postConfirmation = createAuthLambda(scope, { name: 'post-confirmation', environment, usersTableName, lambdaRole });

  // for magic links:
  // const createAuthChallenge = createAuthLambda('create-auth-challenge');
  // const defineAuthChallenge = createAuthLambda('define-auth-challenge');
  // const verifyAuthChallengeResponse = createAuthLambda('verify-auth-challenge-response');

  // User Pool and client
  const userPool = new cognito.UserPool(scope, 'users', {
    standardAttributes: { email: { required: true, mutable: true } },
    customAttributes: {
      authChallenge: new cognito.StringAttribute({ mutable: true }),
    },
    passwordPolicy: {
      minLength: 8,
      requireDigits: true,
      requireUppercase: true,
      requireSymbols: true,
    },
    accountRecovery: cognito.AccountRecovery.NONE,
    selfSignUpEnabled: true,
    signInAliases: { email: true },
    lambdaTriggers: {
      preSignUp,
      // createAuthChallenge,
      // defineAuthChallenge,
      // verifyAuthChallengeResponse,
      // postAuthentication,
      postConfirmation
    },
    removalPolicy: cdk.RemovalPolicy.DESTROY,
  })

  // postAuthentication.role?.attachInlinePolicy(
  //   new iam.Policy(scope, 'allowConfirmingUser', {
  //     statements: [
  //       new iam.PolicyStatement({
  //         effect: iam.Effect.ALLOW,
  //         actions: ['cognito-idp:AdminUpdateUserAttributes'],
  //         resources: [userPool.userPoolArn],
  //       }),
  //     ],
  //   })
  // )

  const userPoolClient = userPool.addClient('webAppClient', {
    authFlows: { 
      // custom: true  // true for magic links
      userPassword: true,
      userSrp: true
    },
  })

  const authApi = new apigateway.RestApi(scope, `${appName.toLowerCase()}-auth-api-${environment}`, {
    restApiName: `${appName.toLowerCase()}-auth-api-${environment}`,
    defaultCorsPreflightOptions: {
      allowOrigins: ['*'],
      allowMethods: ['*'],
      allowHeaders: ['*']
    },
  });

  // const signIn = createAuthLambda(scope, { name: 'signin', environment, usersTableName, lambdaRole })
  //   .addEnvironment('SES_FROM_ADDRESS', 'alexmaragakis@hotmail.co.uk')
  //   .addEnvironment('USER_POOL_ID', userPool.userPoolId)

  // signIn.addToRolePolicy(
  //   new iam.PolicyStatement({
  //     effect: iam.Effect.ALLOW,
  //     actions: ['ses:SendEmail'],
  //     resources: ['*'],
  //   })
  // )
  // signIn.addToRolePolicy(
  //   new iam.PolicyStatement({
  //     effect: iam.Effect.ALLOW,
  //     actions: ['cognito-idp:AdminUpdateUserAttributes'],
  //     resources: ['*'],
  //   })
  // )

  // authApi.root.addMethod('POST', new apigateway.LambdaIntegration(signIn));

  return {
    userPool,
    userPoolClient,
    authApi,
  }
}

interface RrAuthStackProps extends BackendStackProps {
  usersTable: ddb.Table;
  lambdaRole: iam.IRole;
}

export function recoveryRoadAuthStack(scope: Construct, props: RrAuthStackProps) {
  const { environment, usersTable, lambdaRole } = props;

  const postAuthenticationLambda = createAuthLambda(scope, { name: 'post-authentication', environment, usersTableName:usersTable.tableName, lambdaRole });
  const postConfirmationLambda = createAuthLambda(scope, { name: 'post-confirmation', environment, usersTableName: usersTable.tableName, lambdaRole });

  usersTable.grantReadWriteData(postAuthenticationLambda);
  usersTable.grantReadWriteData(postConfirmationLambda);

  const userPool = new cognito.UserPool(scope, 'users', {
    userPoolName: `${appName}-user-pool-${environment}`,
    standardAttributes: {
      email: { required: true, mutable: true }
    },
    customAttributes: {
      authChallenge: new cognito.StringAttribute({ mutable: true }),
    },
    passwordPolicy: {
      requireDigits: true,
      requireUppercase: true,
      requireSymbols: true,
      requireLowercase: true,
      minLength: 8,
    },
    lambdaTriggers: {
      postAuthentication: postAuthenticationLambda,
      postConfirmation: postConfirmationLambda,
    },
    accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
    selfSignUpEnabled: true,
    signInAliases: {
      email: true
    },
    userVerification: {
      emailStyle: cognito.VerificationEmailStyle.CODE,
      emailSubject: 'Verify your email for Recovery Road',
      emailBody: 'Thanks for signing up! Your verification code is {####}',
    },
    removalPolicy: cdk.RemovalPolicy.DESTROY,
  });

  const userPoolClient = userPool.addClient('webAppClient', {
    userPoolClientName: `${appName}-web-client-${environment}`,
    generateSecret: false,
    authFlows: {
      adminUserPassword: true,
      userPassword: true,
      userSrp: true,
    },
    oAuth: {
      flows: {
        authorizationCodeGrant: true,
        implicitCodeGrant: true,
      },
      scopes: [
        cognito.OAuthScope.EMAIL,
        cognito.OAuthScope.OPENID,
        cognito.OAuthScope.PROFILE,
      ],
      callbackUrls: ['http://localhost:3000/callback', 'https://localhost:3000/callback'],
      logoutUrls: ['http://localhost:3000/logout', 'https://localhost:3000/logout'],
    },
  });

  return { userPool, userPoolClient };
}
