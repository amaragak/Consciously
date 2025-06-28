import * as cognito from 'aws-cdk-lib/aws-cognito';
import { appName, BackendStackProps } from './backend-stack';
import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';

type MagicLinkStackProps = BackendStackProps & {
}

export function createMagicLinkStack(scope: Construct, props: MagicLinkStackProps) {
  const { environment } = props;

  // Create Cognito User Pool
  const userPool = new cognito.UserPool(scope, 'BreaksUserPool', {
    userPoolName: `${appName.toLowerCase()}-userpool-${environment}`,
    selfSignUpEnabled: true,
    signInAliases: {
      email: true, // Allow sign-in with email (using Magic Link)
    },
    standardAttributes: {
      email: {
        required: true,
        mutable: true,
      },
    },
    autoVerify: {
      email: true, // Automatically verify the email for OTP (Magic Link)
    },
    mfa: cognito.Mfa.OFF, // Disable traditional MFA, we will use Magic Link (OTP) instead
    passwordPolicy: {
      minLength: 8, // You can keep this for password-based registration if you want fallback
      requireLowercase: true,
      requireUppercase: true,
      requireDigits: true,
      requireSymbols: true,
    },
    accountRecovery: cognito.AccountRecovery.EMAIL_ONLY, // Use email for recovery
    removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only (change for production)
    lambdaTriggers: {
      // You can set triggers for custom email verifications if needed
    },
    // Enable Magic Link functionality by configuring OTP (One-Time-Password) settings
    signInPolicy: {
      allowedFirstAuthFactors: {
        password: true,
        emailOtp: true
      }
    }
  });

  const userPoolClient = userPool.addClient('BreaksUserPoolClient', {
    userPoolClientName: `${appName.toLowerCase()}-client-${environment}`,
    authFlows: {
      // userPassword: true,
      userSrp: true,
      user: true
    },
    oAuth: {
      flows: {
        authorizationCodeGrant: true,
      },
      callbackUrls: ['http://localhost:3000'],
      logoutUrls: ['http://localhost:3000'],
    },
    supportedIdentityProviders: [
      cognito.UserPoolClientIdentityProvider.COGNITO,
    ],
  });

  // const magicLinkStack = new Passwordless(this, 'Passwordless', {
  //   userPool,
  //   userPoolClients: [userPoolClient],
  //   magicLink: {
  //     sesFromAddress: 'alexmaragakis@hotmail.co.uk',
  //     secretsTableProps: {
  //       removalPolicy: cdk.RemovalPolicy.DESTROY,
  //       billingMode: cdk.aws_dynamodb.BillingMode.PAY_PER_REQUEST,
  //     },
  //   },
  //   userPoolProps: {
  //     removalPolicy: cdk.RemovalPolicy.DESTROY,
  //   },
  // });

  return {
    userPool,
    userPoolClient,
  }
}
