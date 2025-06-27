import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import { AwsCustomResource, AwsCustomResourcePolicy, PhysicalResourceId } from 'aws-cdk-lib/custom-resources';
import { Construct } from 'constructs';
import * as path from 'path';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as ses from 'aws-cdk-lib/aws-ses';
// import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
// import * as s3 from 'aws-cdk-lib/aws-s3';
// import * as amplify from 'aws-cdk-lib/aws-amplify';
// import * as amplifyAlpha from '@aws-cdk/aws-amplify-alpha';
// import * as codebuild from 'aws-cdk-lib/aws-codebuild';
// import { SecretValue } from 'aws-cdk-lib';
import { Nextjs } from 'cdk-nextjs-standalone';
// import { Passwordless } from "amazon-cognito-passwordless-auth/cdk";
// import { createAuthStack } from './auth-stack';

export const appName = 'ConciouslyExtension';

export interface BackendStackProps extends cdk.StackProps {
  environment: string;
}

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: BackendStackProps) {
    super(scope, id, props);

    const { environment } = props;

    const emailAddress = 'alexmaragakis@hotmail.co.uk';  // Replace with the email you want to verify.

    // Create SES identity to verify the email address
    new ses.CfnEmailIdentity(this, 'SESVerification', {
      emailIdentity: emailAddress,
    });

    // Optionally, you can add IAM permissions if necessary (for sending emails)
    const sesPolicy = new iam.PolicyStatement({
      actions: ['ses:SendEmail', 'ses:SendRawEmail'],
      resources: ['*'],
    });

    // Attach the SES policy to a role (for example, for Lambda or any other service)
    const role = new iam.Role(this, 'SesSendRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    role.addToPolicy(sesPolicy);

    // const originAccessControl = new cloudfront.CfnOriginAccessControl(this, 'OAC', {
    //   originAccessControlConfig: {
    //     name: `${appName.toLowerCase()}-oac`,
    //     originAccessControlOriginType: 's3',
    //     signingBehavior: 'always',
    //     signingProtocol: 'sigv4',
    //     description: 'OAC for CloudFront to access S3',
    //   },
    // });

    // const amplifyApp = new amplifyAlpha.App(this, `${appName.toLowerCase()}-amplify-${environment}`, {
    //   platform: amplifyAlpha.Platform.WEB_COMPUTE,
    //   sourceCodeProvider: new amplifyAlpha.GitHubSourceCodeProvider({
    //     owner: 'dherealmark289',
    //     repository: 'Extension',
    //     oauthToken: SecretValue.secretsManager('mark-gh-token'),
    //   }),
    //   autoBranchDeletion: true, // Automatically delete branches when removed
    //   buildSpec: codebuild.BuildSpec.fromObjectToYaml({
    //     // Alternatively add a `amplify.yml` to the repo
    //     version: '1.0',
    //     frontend: {
    //       phases: {
    //         preBuild: {
    //           commands: [
    //             'pwd',
    //             'cd frontend',
    //             'npm install'
    //           ],
    //         },
    //         build: {
    //           commands: [
    //             'pwd',
    //             'npm run build'
    //           ],
    //         },
    //       },
    //       artifacts: {
    //         // baseDirectory: 'frontend/.next',
    //         baseDirectory: '.next',
    //         files: [ '**/*' ],
    //       },
    //     },
    //   }),
    // });

    // const main = amplifyApp.addBranch('main'); // `id` will be used as repo branch name
    // const dev = amplifyApp.addBranch('v4', {
    //   performanceMode: true, // optional, enables performance mode
    //   autoBuild: true
    // });
    // dev.addEnvironment('STAGE', 'dev');

    // const websiteBucket = new s3.Bucket(this, 'WebsiteBucket', {
    //   bucketName: `conciously-extension-${environment}`,
    //   websiteIndexDocument: 'index.html',
    //   websiteErrorDocument: 'index.html',
    //   publicReadAccess: false,
    //   blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL, // Ensuring public access is blocked
    //   removalPolicy: cdk.RemovalPolicy.DESTROY,
    //   autoDeleteObjects: true,
    // });

    // // Lambda function for SSR with Next.js
    // const ssrLambda = new lambda.Function(this, 'SSRLambda', {
    //   runtime: lambda.Runtime.NODEJS_18_X,
    //   handler: 'ssr.handler',
    //   code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/ssr')), // Ensure you have the SSR Lambda code in the correct directory
    //   environment: {
    //     BUCKET_NAME: websiteBucket.bucketName,
    //     NEXTJS_DIST_DIR: '/var/task/.next', // Path where .next files are stored in the Lambda
    //   },
    // });

    // // Attach an IAM role to the Lambda to allow access to S3
    // websiteBucket.grantRead(ssrLambda);

    // const distribution = new cloudfront.CfnDistribution(this, 'Distribution', {
    //   distributionConfig: {
    //     enabled: true,
    //     defaultRootObject: 'index.html',
    //     origins: [
    //       {
    //         id: 'S3Origin',
    //         domainName: websiteBucket.bucketRegionalDomainName,
    //         s3OriginConfig: {},  // required and must be an empty object when using OAC
    //         originAccessControlId: originAccessControl.ref,
    //       }
    //     ],
    //     defaultCacheBehavior: {
    //       targetOriginId: 'S3Origin',
    //       viewerProtocolPolicy: 'redirect-to-https',
    //       allowedMethods: ['GET', 'HEAD'],
    //       cachedMethods: ['GET', 'HEAD'],
    //       forwardedValues: {
    //         queryString: false,
    //         cookies: { forward: 'none' },
    //       },
    //     },
    //     customErrorResponses: [
    //       {
    //         errorCode: 403,
    //         responseCode: 200,
    //         responsePagePath: '/index.html',
    //         errorCachingMinTtl: 0,
    //       },
    //       {
    //         errorCode: 404,
    //         responseCode: 200,
    //         responsePagePath: '/index.html',
    //         errorCachingMinTtl: 0,
    //       },
    //     ],
    //     priceClass: 'PriceClass_100',
    //   },
    // });

    // Create bucket policy for CloudFront access with OAC
    // const bucketPolicy = new s3.BucketPolicy(this, 'WebsiteBucketPolicy', {
    //   bucket: websiteBucket,
    // });

    // bucketPolicy.document.addStatements(
    //   new iam.PolicyStatement({
    //     actions: ['s3:GetObject'],
    //     resources: [websiteBucket.arnForObjects('*')],
    //     principals: [new iam.ServicePrincipal('cloudfront.amazonaws.com')],
    //     conditions: {
    //       StringEquals: {
    //         'AWS:SourceArn': `arn:aws:cloudfront::${this.account}:distribution/${distribution.attrId}`,
    //       },
    //     },
    //   })
    // );

    

    // Create DynamoDB tables
    const usersTable = new dynamodb.Table(this, 'UsersTable', {
      tableName: `${appName.toLowerCase()}-users-${environment}`,
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only
    });

    const breaksTable = new dynamodb.Table(this, 'BreaksTable', {
      tableName: `${appName.toLowerCase()}-breaks-${environment}`,
      partitionKey: { name: 'breakId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only
    });

    // Add GSI for breaks table
    breaksTable.addGlobalSecondaryIndex({
      indexName: 'userId-index',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'startTime', type: dynamodb.AttributeType.STRING },
    });

    // Create Tab Stash table
    const tabStashTable = new dynamodb.Table(this, 'TabStashTable', {
      tableName: `${appName.toLowerCase()}-tabstash-${environment}`,
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'tabId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Create Site Preferences table
    const sitePreferencesTable = new dynamodb.Table(this, 'SitePreferencesTable', {
      tableName: `${appName.toLowerCase()}-sitepreferences-${environment}`,
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Create User Preferences table
    const userPreferencesTable = new dynamodb.Table(this, 'UserPreferencesTable', {
      tableName: `${appName.toLowerCase()}-userpreferences-${environment}`,
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Create Focus Sessions table
    const focusSessionsTable = new dynamodb.Table(this, 'FocusSessionsTable', {
      tableName: `${appName.toLowerCase()}-focussessions-${environment}`,
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sessionId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add GSI for focus sessions to query by date
    focusSessionsTable.addGlobalSecondaryIndex({
      indexName: 'userId-startTime-index',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'startTime', type: dynamodb.AttributeType.STRING },
    });

    // Create Cognito User Pool
    // const userPool = new cognito.UserPool(this, 'BreaksUserPool', {
    //   userPoolName: `${appName.toLowerCase()}-userpool-${environment}`,
    //   selfSignUpEnabled: true,
    //   signInAliases: {
    //     email: true, // Allow sign-in with email (using Magic Link)
    //   },
    //   standardAttributes: {
    //     email: {
    //       required: true,
    //       mutable: true,
    //     },
    //   },
    //   autoVerify: {
    //     email: true, // Automatically verify the email for OTP (Magic Link)
    //   },
    //   mfa: cognito.Mfa.OFF, // Disable traditional MFA, we will use Magic Link (OTP) instead
    //   passwordPolicy: {
    //     minLength: 8, // You can keep this for password-based registration if you want fallback
    //     requireLowercase: true,
    //     requireUppercase: true,
    //     requireDigits: true,
    //     requireSymbols: true,
    //   },
    //   accountRecovery: cognito.AccountRecovery.EMAIL_ONLY, // Use email for recovery
    //   removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only (change for production)
    //   lambdaTriggers: {
    //     // You can set triggers for custom email verifications if needed
    //   },
    //   // Enable Magic Link functionality by configuring OTP (One-Time-Password) settings
    //   signInPolicy: {
    //     allowedFirstAuthFactors: {
    //       password: true,
    //       emailOtp: true
    //     }
    //   }
    // });

    // const userPoolClient = userPool.addClient('BreaksUserPoolClient', {
    //   userPoolClientName: `${appName.toLowerCase()}-client-${environment}`,
    //   authFlows: {
    //     // userPassword: true,
    //     userSrp: true,
    //     user: true
    //   },
    //   oAuth: {
    //     flows: {
    //       authorizationCodeGrant: true,
    //     },
    //     callbackUrls: ['http://localhost:3000'],
    //     logoutUrls: ['http://localhost:3000'],
    //   },
    //   supportedIdentityProviders: [
    //     cognito.UserPoolClientIdentityProvider.COGNITO,
    //   ],
    // });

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
    // Create Lambda functions
    const lambdaRole = new iam.Role(this, 'LambdaRole', {
      roleName: `${appName.toLowerCase()}-lambda-role-${environment}`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    // const authStack = createAuthStack(this, {
    //   environment,
    //   usersTableName: usersTable.tableName,
    //   lambdaRole,
    // });

    const createAuthLambda = (name: string) => {
      // return new lambda.Function(this,`${name}Lambda`, {
      //   functionName: `${appName.toLowerCase()}-${name}-${environment}`,
      //   runtime: lambda.Runtime.NODEJS_18_X,
      //   handler: 'handler',
      //   code: lambda.Code.fromAsset(path.join(__dirname, `../lambda/auth/${name}/index.ts`)),
      //   role: lambdaRole,
      //   environment: {
      //     USERS_TABLE: usersTable.tableName,
      //   },
      // });

      return new lambdaNodejs.NodejsFunction(this, `${name}Lambda`, {
        functionName: `${appName.toLowerCase()}-${name}-${environment}`,
        entry: path.join(__dirname, `../lambda/auth/${name}/index.ts`),
        handler: 'handler',
        environment: {
          USERS_TABLE: usersTable.tableName,
        },
      });
    }

    // const postConfirmationTrigger = new lambda.Function(this, 'PostConfirmationTrigger', {
    //   functionName: `${appName.toLowerCase()}-post-confirmation-trigger-${environment}`,
    //   runtime: lambda.Runtime.NODEJS_18_X,
    //   handler: 'index.handler',
    //   code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/cognito-triggers/post-confirmation')),
    //   role: lambdaRole,
    //   environment: {
    //     USERS_TABLE: usersTable.tableName,
    //   },
    // });

    // userPool.addTrigger(
    //   cognito.UserPoolOperation.POST_CONFIRMATION,
    //   postConfirmationTrigger
    // );
  
    const postAuthentication = createAuthLambda('post-authentication');
    const preSignUp = createAuthLambda('pre-signup');
    const createAuthChallenge = createAuthLambda('create-auth-challenge');
    const defineAuthChallenge = createAuthLambda('define-auth-challenge');
    const verifyAuthChallengeResponse = createAuthLambda('verify-auth-challenge-response');
    const postConfirmation = createAuthLambda('post-confirmation');
  
    // User Pool and client
    const userPool = new cognito.UserPool(this, 'users', {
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
        createAuthChallenge,
        defineAuthChallenge,
        verifyAuthChallengeResponse,
        postAuthentication,
        postConfirmation
      },
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    })
  
    postAuthentication.role?.attachInlinePolicy(
      new iam.Policy(this, 'allowConfirmingUser', {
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
  
    // const authApi = new apigateway.RestApi(this, 'authApi', {
    //   endpointConfiguration: { types: [apigateway.EndpointType.REGIONAL] },
    //   defaultCorsPreflightOptions: {
    //     allowOrigins: ['*'],
    //     allowMethods: ['*'],
    //     allowHeaders: ['*'],
    //     allowCredentials: false,
    //     maxAge: cdk.Duration.days(1),
    //   },
    //   deployOptions: { stageName: 'dev' },
    // })

    const authApi = new apigateway.RestApi(this, `${appName.toLowerCase()}-auth-api-${environment}`, {
      restApiName: `${appName.toLowerCase()}-auth-api-${environment}`,
      defaultCorsPreflightOptions: {
        allowOrigins: ['*'],
        allowMethods: ['*'],
        allowHeaders: ['*']
      },
    });
  
    const signIn = createAuthLambda('signin')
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
        resources: ['*'],
      })
    )

    authApi.root.addMethod('POST', new apigateway.LambdaIntegration(signIn));

    function addCorsOptions(apiResource: apigateway.IResource) {
      if (apiResource.node.tryFindChild('OPTIONS')) return;
      apiResource.addMethod('OPTIONS', new apigateway.MockIntegration({
        integrationResponses: [{
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers': "'Content-Type,Authorization'",
            'method.response.header.Access-Control-Allow-Origin': "'*'",
            'method.response.header.Access-Control-Allow-Methods': "'OPTIONS,GET,POST,PUT,DELETE'",
          },
        }],
        passthroughBehavior: apigateway.PassthroughBehavior.NEVER,
        requestTemplates: {
          'application/json': '{"statusCode": 200}',
        },
      }), {
        methodResponses: [{
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers': true,
            'method.response.header.Access-Control-Allow-Origin': true,
            'method.response.header.Access-Control-Allow-Methods': true,
          },
        }],
      });
    }

    // Add OPTIONS method for CORS preflight
    addCorsOptions(authApi.root);

    // Grant DynamoDB permissions to Lambda
    usersTable.grantReadWriteData(lambdaRole);
    breaksTable.grantReadWriteData(lambdaRole);
    tabStashTable.grantReadWriteData(lambdaRole);
    sitePreferencesTable.grantReadWriteData(lambdaRole);
    userPreferencesTable.grantReadWriteData(lambdaRole);
    focusSessionsTable.grantReadWriteData(lambdaRole);

    // Create Lambda functions for CRUD operations
    const usersLambda = new lambda.Function(this, 'UsersLambda', {
      functionName: `${appName.toLowerCase()}-users-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/users')),
      role: lambdaRole,
      environment: {
        USERS_TABLE: usersTable.tableName,
      },
    });

    const breaksLambda = new lambda.Function(this, 'BreaksLambda', {
      functionName: `${appName.toLowerCase()}-breaks-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/breaks')),
      role: lambdaRole,
      environment: {
        BREAKS_TABLE: breaksTable.tableName,
        USERS_TABLE: usersTable.tableName,
      },
    });

    const tabStashLambda = new lambda.Function(this, 'TabStashLambda', {
      functionName: `${appName.toLowerCase()}-tabstash-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/tabstash')),
      role: lambdaRole,
      environment: {
        TABSTASH_TABLE: tabStashTable.tableName,
        USERS_TABLE: usersTable.tableName,
      },
    });

    const sitePreferencesLambda = new lambda.Function(this, 'SitePreferencesLambda', {
      functionName: `${appName.toLowerCase()}-sitepreferences-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/sitepreferences')),
      role: lambdaRole,
      environment: {
        SITEPREFERENCES_TABLE: sitePreferencesTable.tableName,
        USERS_TABLE: usersTable.tableName,
      },
    });

    const userPreferencesLambda = new lambda.Function(this, 'UserPreferencesLambda', {
      functionName: `${appName.toLowerCase()}-userpreferences-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/userpreferences')),
      role: lambdaRole,
      environment: {
        USERPREFERENCES_TABLE: userPreferencesTable.tableName,
        USERS_TABLE: usersTable.tableName,
      },
    });

    const focusSessionsLambda = new lambda.Function(this, 'FocusSessionsLambda', {
      functionName: `${appName.toLowerCase()}-focussessions-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/focussessions')),
      role: lambdaRole,
      environment: {
        FOCUSSESSIONS_TABLE: focusSessionsTable.tableName,
        USERS_TABLE: usersTable.tableName,
      },
    });

    // Create Lambda function for populating breaks table
    const populateBreaksLambda = new lambda.Function(this, 'PopulateBreaksLambda', {
      functionName: `${appName.toLowerCase()}-populate-breaks-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/seed/breaks')),
      role: lambdaRole,
      environment: {
        BREAKS_TABLE: breaksTable.tableName,
      },
    });

    // Create custom resource to populate breaks table
    new AwsCustomResource(this, 'PopulateBreaksResource', {
      onCreate: {
        service: 'Lambda',
        action: 'invoke',
        parameters: {
          FunctionName: populateBreaksLambda.functionName,
          InvocationType: 'RequestResponse',
        },
        physicalResourceId: PhysicalResourceId.of('PopulateBreaksResource'),
      },
      policy: AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({
          actions: ['lambda:InvokeFunction'],
          resources: [populateBreaksLambda.functionArn],
        }),
      ]),
    });

    // Create API Gateway with CORS
    const api = new apigateway.RestApi(this, 'BreaksApi', {
      restApiName: `${appName.toLowerCase()}-api-${environment}`,
      description: 'API for managing breaks and users',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          'Content-Type',
          'Authorization',
          'X-Amz-Date',
          'X-Api-Key',
          'X-Amz-Security-Token',
          'X-Amz-User-Agent',
        ],
        allowCredentials: true,
        maxAge: cdk.Duration.days(1),
      },
    });

    // Add Cognito authorizer
    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'BreaksAuthorizer', {
      authorizerName: `${appName.toLowerCase()}-authorizer-${environment}`,
      cognitoUserPools: [userPool],
    });

    // Create API resources and methods
    const users = api.root.addResource('users');
    const breaks = api.root.addResource('breaks');
    const tabstash = api.root.addResource('tabstash');
    const sitepreferences = api.root.addResource('sitepreferences');
    const userpreferences = api.root.addResource('userpreferences');
    const focussessions = api.root.addResource('focussessions');

    // Users endpoints
    users.addMethod('GET', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });
    users.addMethod('POST', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '201',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });
    users.addMethod('PUT', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });
    users.addMethod('DELETE', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });

    // Breaks endpoints
    breaks.addMethod('GET', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });
    breaks.addMethod('POST', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '201',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });
    breaks.addMethod('PUT', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });
    breaks.addMethod('DELETE', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
      methodResponses: [
        {
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Origin': true,
          },
        },
      ],
    });

    // Tab Stash endpoints
    tabstash.addMethod('GET', new apigateway.LambdaIntegration(tabStashLambda), { authorizer });
    tabstash.addMethod('POST', new apigateway.LambdaIntegration(tabStashLambda), { authorizer });
    tabstash.addMethod('PUT', new apigateway.LambdaIntegration(tabStashLambda), { authorizer });
    tabstash.addMethod('DELETE', new apigateway.LambdaIntegration(tabStashLambda), { authorizer });

    // Site Preferences endpoints
    sitepreferences.addMethod('GET', new apigateway.LambdaIntegration(sitePreferencesLambda), { authorizer });
    sitepreferences.addMethod('POST', new apigateway.LambdaIntegration(sitePreferencesLambda), { authorizer });
    sitepreferences.addMethod('PUT', new apigateway.LambdaIntegration(sitePreferencesLambda), { authorizer });
    sitepreferences.addMethod('DELETE', new apigateway.LambdaIntegration(sitePreferencesLambda), { authorizer });

    // User Preferences endpoints
    userpreferences.addMethod('GET', new apigateway.LambdaIntegration(userPreferencesLambda), { authorizer });
    userpreferences.addMethod('POST', new apigateway.LambdaIntegration(userPreferencesLambda), { authorizer });
    userpreferences.addMethod('PUT', new apigateway.LambdaIntegration(userPreferencesLambda), { authorizer });
    userpreferences.addMethod('DELETE', new apigateway.LambdaIntegration(userPreferencesLambda), { authorizer });

    // Focus Sessions endpoints
    focussessions.addMethod('GET', new apigateway.LambdaIntegration(focusSessionsLambda), { authorizer });
    focussessions.addMethod('POST', new apigateway.LambdaIntegration(focusSessionsLambda), { authorizer });
    focussessions.addMethod('PUT', new apigateway.LambdaIntegration(focusSessionsLambda), { authorizer });
    focussessions.addMethod('DELETE', new apigateway.LambdaIntegration(focusSessionsLambda), { authorizer });

    const nextApp = new Nextjs(this, `${appName.toLowerCase()}-nextjs-${environment}`, {
      nextjsPath: path.join(__dirname, '../../frontend'),
      environment: {
        NEXT_PUBLIC_API_URL: `https://${api.url}`,
        NEXT_PUBLIC_AUTH_API_URL: `https://${authApi.url}`,
        NEXT_PUBLIC_REGION: this.region, // region
        NEXT_PUBLIC_USER_POOL_ID: userPool.userPoolId, // Cognito User Pool ID
        NEXT_PUBLIC_USER_POOL_CLIENT_ID: userPoolClient.userPoolClientId, // Cognito Client ID
        NEXT_PUBLIC_MANDATORY_SIGN_IN: 'false', // Use true or false depending on the setup
      },
      buildCommand: 'npx @opennextjs/aws@latest build'
    });

    new cdk.CfnOutput(this, `${appName}UserPoolId`, {
      value: userPool.userPoolId,
      description: 'Cognito User Pool ID',
      exportName: `${appName}UserPoolId`,
    });

    new cdk.CfnOutput(this, `${appName}UserPoolClientId`, {
      value: userPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID',
      exportName: `${appName}UserPoolClientId`,
    });

    new cdk.CfnOutput(this, `${appName}APIEndpoint`, {
      value: api.url,
      description: 'API Gateway Endpoint',
      exportName: `${appName}APIEndpoint`,
    });

    new cdk.CfnOutput(this, `${appName}AuthAPIEndpoint`, {
      value: authApi.url,
      description: 'API Gateway Auth Endpoint',
      exportName: `${appName}AuthAPIEndpoint`,
    });

    new cdk.CfnOutput(this, `${appName}BucketName`, {
      value: nextApp.bucket.bucketName,
      description: 'Website S3 Bucket Name',
      exportName: `${appName}BucketName`,
    });

    new cdk.CfnOutput(this, `${appName}DistributionDomainName`, {
      value: `https://${nextApp.distribution.distributionDomain}`,
      description: 'CloudFront Distribution Domain Name',
      exportName: `${appName}DistributionDomainName`,
    });

    new cdk.CfnOutput(this, `${appName}DistributionId`, {
      value: nextApp.distribution.distributionId,
      exportName: `${appName}DistributionId`,
    });
  }
} 