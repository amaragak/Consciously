import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import { AwsCustomResource, AwsCustomResourcePolicy, PhysicalResourceId } from 'aws-cdk-lib/custom-resources';
import { Construct } from 'constructs';
import * as path from 'path';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as amplify from 'aws-cdk-lib/aws-amplify';
import * as amplifyAlpha from '@aws-cdk/aws-amplify-alpha';
import * as codebuild from 'aws-cdk-lib/aws-codebuild';
import { SecretValue } from 'aws-cdk-lib';
import { Nextjs } from 'cdk-nextjs-standalone';

const appName = 'ConciouslyExtension';

export interface BackendStackProps extends cdk.StackProps {
  environment: string;
}

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: BackendStackProps) {
    super(scope, id, props);

    const { environment } = props;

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

    // Create skillUps table
    const skillUpsTable = new dynamodb.Table(this, 'SkillUpsTable', {
      tableName: `${appName.toLowerCase()}-skillups-${environment}`,
      partitionKey: { name: 'skillUpId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add GSI for skillUps table to query by breakId
    skillUpsTable.addGlobalSecondaryIndex({
      indexName: 'breakId-index',
      partitionKey: { name: 'breakId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
    });

    // Create Cognito User Pool
    const userPool = new cognito.UserPool(this, 'BreaksUserPool', {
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
    });

    const userPoolClient = userPool.addClient('BreaksUserPoolClient', {
      userPoolClientName: `${appName.toLowerCase()}-client-${environment}`,
      authFlows: {
        userPassword: true,
        userSrp: true,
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

    // Create Lambda functions
    const lambdaRole = new iam.Role(this, 'LambdaRole', {
      roleName: `${appName.toLowerCase()}-lambda-role-${environment}`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    // Grant DynamoDB permissions to Lambda
    usersTable.grantReadWriteData(lambdaRole);
    breaksTable.grantReadWriteData(lambdaRole);
    skillUpsTable.grantReadWriteData(lambdaRole);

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

    const skillUpsLambda = new lambda.Function(this, 'SkillUpsLambda', {
      functionName: `${appName.toLowerCase()}-skillups-lambda-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/skillups')),
      environment: {
        SKILLUPS_TABLE: skillUpsTable.tableName,
        BREAKS_TABLE: breaksTable.tableName,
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
    const skillUps = api.root.addResource('skillups');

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

    // Add methods for skillUps resource
    skillUps.addMethod('GET', new apigateway.LambdaIntegration(skillUpsLambda));
    skillUps.addMethod('POST', new apigateway.LambdaIntegration(skillUpsLambda));
    skillUps.addMethod('PUT', new apigateway.LambdaIntegration(skillUpsLambda));
    skillUps.addMethod('DELETE', new apigateway.LambdaIntegration(skillUpsLambda));

    // Add Cognito triggers for user table synchronization
    const postConfirmationTrigger = new lambda.Function(this, 'PostConfirmationTrigger', {
      functionName: `${appName.toLowerCase()}-post-confirmation-trigger-${environment}`,
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/cognito-triggers/post-confirmation')),
      role: lambdaRole,
      environment: {
        USERS_TABLE: usersTable.tableName,
      },
    });

    userPool.addTrigger(
      cognito.UserPoolOperation.POST_CONFIRMATION,
      postConfirmationTrigger
    );

    const nextApp = new Nextjs(this, `${appName.toLowerCase()}-nextjs-${environment}`, {
      nextjsPath: path.join(__dirname, '../../frontend'),
      environment: {
        NEXT_PUBLIC_API_URL: `https://${api.url}`,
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