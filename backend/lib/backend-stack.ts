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

export interface BackendStackProps extends cdk.StackProps {
  environment: string;
}

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: BackendStackProps) {
    super(scope, id, props);

    const { environment } = props;

    const originAccessControl = new cloudfront.CfnOriginAccessControl(this, 'OAC', {
      originAccessControlConfig: {
        name: 'ConciouslyOAC',
        originAccessControlOriginType: 's3',
        signingBehavior: 'always',
        signingProtocol: 'sigv4',
        description: 'OAC for CloudFront to access S3',
      },
    });

    const websiteBucket = new s3.Bucket(this, 'WebsiteBucket', {
      bucketName: `conciously-website-${environment}`,
      websiteIndexDocument: 'index.html',
      websiteErrorDocument: 'index.html',
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL, // Ensuring public access is blocked
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const distribution = new cloudfront.CfnDistribution(this, 'Distribution', {
      distributionConfig: {
        enabled: true,
        defaultRootObject: 'index.html',
        origins: [
          {
            id: 'S3Origin',
            domainName: websiteBucket.bucketRegionalDomainName,
            s3OriginConfig: {},  // required and must be an empty object when using OAC
            originAccessControlId: originAccessControl.ref,
          },
        ],
        defaultCacheBehavior: {
          targetOriginId: 'S3Origin',
          viewerProtocolPolicy: 'redirect-to-https',
          allowedMethods: ['GET', 'HEAD'],
          cachedMethods: ['GET', 'HEAD'],
          forwardedValues: {
            queryString: false,
            cookies: { forward: 'none' },
          },
        },
        customErrorResponses: [
          {
            errorCode: 403,
            responseCode: 200,
            responsePagePath: '/index.html',
            errorCachingMinTtl: 0,
          },
          {
            errorCode: 404,
            responseCode: 200,
            responsePagePath: '/index.html',
            errorCachingMinTtl: 0,
          },
        ],
        priceClass: 'PriceClass_100',
      },
    });

    // Explicitly allow CloudFront to access objects in the bucket
    const bucketPolicy = new iam.PolicyStatement({
      actions: ['s3:GetObject'],
      resources: [websiteBucket.arnForObjects('*')],
      principals: [new iam.ServicePrincipal('cloudfront.amazonaws.com')],
      conditions: {
        StringEquals: {
          'AWS:SourceArn': `arn:aws:cloudfront::${this.account}:distribution/${distribution.attrId}`,
        },
      },
    });

    // Create DynamoDB tables
    const usersTable = new dynamodb.Table(this, 'UsersTable', {
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only
    });

    const breaksTable = new dynamodb.Table(this, 'BreaksTable', {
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
      selfSignUpEnabled: true,
      signInAliases: {
        email: true,
      },
      standardAttributes: {
        email: {
          required: true,
          mutable: true,
        },
      },
      autoVerify: {
        email: true,
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const userPoolClient = userPool.addClient('BreaksUserPoolClient', {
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
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    // Grant DynamoDB permissions to Lambda
    usersTable.grantReadWriteData(lambdaRole);
    breaksTable.grantReadWriteData(lambdaRole);
    skillUpsTable.grantReadWriteData(lambdaRole);

    // Create Lambda functions for CRUD operations
    const usersLambda = new lambda.Function(this, 'UsersLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/users')),
      role: lambdaRole,
      environment: {
        USERS_TABLE: usersTable.tableName,
      },
    });

    const breaksLambda = new lambda.Function(this, 'BreaksLambda', {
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
      policy: AwsCustomResourcePolicy.fromSdkCalls({
        resources: [populateBreaksLambda.functionArn],
      }),
    });

    // Create API Gateway with CORS
    const api = new apigateway.RestApi(this, 'BreaksApi', {
      restApiName: 'Breaks Service',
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

    // Add CORS configuration for skillUps resource
    skillUps.addMethod('OPTIONS', new apigateway.MockIntegration({
      integrationResponses: [{
        statusCode: '200',
        responseParameters: {
          'method.response.header.Access-Control-Allow-Headers': "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token,X-Amz-User-Agent'",
          'method.response.header.Access-Control-Allow-Origin': "'*'",
          'method.response.header.Access-Control-Allow-Methods': "'OPTIONS,GET,POST,PUT,DELETE'",
          'method.response.header.Access-Control-Allow-Credentials': "'true'",
        },
      }],
      passthroughBehavior: apigateway.PassthroughBehavior.NEVER,
      requestTemplates: {
        "application/json": "{\"statusCode\": 200}"
      },
    }), {
      methodResponses: [{
        statusCode: '200',
        responseParameters: {
          'method.response.header.Access-Control-Allow-Headers': true,
          'method.response.header.Access-Control-Allow-Origin': true,
          'method.response.header.Access-Control-Allow-Methods': true,
          'method.response.header.Access-Control-Allow-Credentials': true,
        },
      }]
    });

    // Add methods for skillUps resource
    skillUps.addMethod('GET', new apigateway.LambdaIntegration(skillUpsLambda));
    skillUps.addMethod('POST', new apigateway.LambdaIntegration(skillUpsLambda));
    skillUps.addMethod('PUT', new apigateway.LambdaIntegration(skillUpsLambda));
    skillUps.addMethod('DELETE', new apigateway.LambdaIntegration(skillUpsLambda));

    // Add Cognito triggers for user table synchronization
    const postConfirmationTrigger = new lambda.Function(this, 'PostConfirmationTrigger', {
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

    // Output values
    new cdk.CfnOutput(this, 'UserPoolId', {
      value: userPool.userPoolId,
    });

    new cdk.CfnOutput(this, 'UserPoolClientId', {
      value: userPoolClient.userPoolClientId,
    });

    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: api.url,
    });
  }
} 