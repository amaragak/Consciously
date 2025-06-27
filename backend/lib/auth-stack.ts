import * as cdk from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import { appName } from './backend-stack';
import { BackendStackProps } from './backend-stack';
import { Construct } from 'constructs';
import * as ddb from 'aws-cdk-lib/aws-dynamodb';
import { createAuthLambda } from './utils';

interface AuthStackProps extends BackendStackProps {
  usersTable: ddb.Table;
  lambdaRole: iam.IRole;
}

export function createAuthStack(scope: Construct, props: AuthStackProps) {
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
