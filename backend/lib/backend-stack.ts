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
import { createAuthStack } from './auth-stack';
import { createSiteStack } from './site-stack';
import { createLamdba } from './utils';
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

    const siteStack = createSiteStack(this, {
      environment,
    });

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

    // Create Lambda functions
    const lambdaRole = new iam.Role(this, 'LambdaRole', {
      roleName: `${appName.toLowerCase()}-lambda-role-${environment}`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    const authStack = createAuthStack(this, {
      environment,
      usersTableName: usersTable.tableName,
      lambdaRole,
    });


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
    addCorsOptions(authStack.authApi.root);

    // Grant DynamoDB permissions to Lambda
    usersTable.grantReadWriteData(lambdaRole);
    breaksTable.grantReadWriteData(lambdaRole);
    skillUpsTable.grantReadWriteData(lambdaRole);

    // Create Lambda functions for CRUD operations
    const usersLambda = createLamdba(this, {
      name: 'users',
      environment: environment,
      environmentVariables: {
        USERS_TABLE: usersTable.tableName,
      },
      lambdaRole,
    })

    const breaksLambda = createLamdba(this, {
      name: 'breaks',
      environment: environment,
      environmentVariables: {
        USERS_TABLE: usersTable.tableName,
        BREAKS_TABLE: breaksTable.tableName,
      },
      lambdaRole,
    });

    const skillupsLambda = createLamdba(this, {
      name: 'skillups',
      environment: environment,
      environmentVariables: {
        SKILLUPS_TABLE: skillUpsTable.tableName,
        BREAKS_TABLE: breaksTable.tableName,
      },
      lambdaRole,
    });

    const populateBreaksLambda = createLamdba(this, {
      name: 'seed/breaks',
      environment: environment,
      environmentVariables: {
        BREAKS_TABLE: breaksTable.tableName,
      },
      lambdaRole,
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
      cognitoUserPools: [authStack.userPool],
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
    skillUps.addMethod('GET', new apigateway.LambdaIntegration(skillupsLambda));
    skillUps.addMethod('POST', new apigateway.LambdaIntegration(skillupsLambda));
    skillUps.addMethod('PUT', new apigateway.LambdaIntegration(skillupsLambda));
    skillUps.addMethod('DELETE', new apigateway.LambdaIntegration(skillupsLambda));

    const nextApp = new Nextjs(this, `${appName.toLowerCase()}-nextjs-${environment}`, {
      nextjsPath: path.join(__dirname, '../../frontend'),
      environment: {
        NEXT_PUBLIC_API_URL: `https://${api.url}`,
        NEXT_PUBLIC_AUTH_API_URL: `https://${authStack.authApi.url}`,
        NEXT_PUBLIC_REGION: this.region, // region
        NEXT_PUBLIC_USER_POOL_ID: authStack.userPool.userPoolId, // Cognito User Pool ID
        NEXT_PUBLIC_USER_POOL_CLIENT_ID: authStack.userPoolClient.userPoolClientId, // Cognito Client ID
        NEXT_PUBLIC_MANDATORY_SIGN_IN: 'false', // Use true or false depending on the setup
      },
      buildCommand: 'npx @opennextjs/aws@latest build'
    });

    new cdk.CfnOutput(this, `${appName}UserPoolId`, {
      value: authStack.userPool.userPoolId,
      description: 'Cognito User Pool ID',
      exportName: `${appName}UserPoolId`,
    });

    new cdk.CfnOutput(this, `${appName}UserPoolClientId`, {
      value: authStack.userPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID',
      exportName: `${appName}UserPoolClientId`,
    });

    new cdk.CfnOutput(this, `${appName}APIEndpoint`, {
      value: api.url,
      description: 'API Gateway Endpoint',
      exportName: `${appName}APIEndpoint`,
    });

    new cdk.CfnOutput(this, `${appName}AuthAPIEndpoint`, {
      value: authStack.authApi.url,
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