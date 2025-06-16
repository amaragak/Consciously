import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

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
    });

    const userPoolClient = userPool.addClient('BreaksUserPoolClient', {
      authFlows: {
        userPassword: true,
        userSrp: true,
      },
    });

    // Create Lambda functions
    const lambdaRole = new iam.Role(this, 'LambdaRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    // Grant DynamoDB permissions to Lambda
    usersTable.grantReadWriteData(lambdaRole);
    breaksTable.grantReadWriteData(lambdaRole);

    // Create Lambda functions for CRUD operations
    const usersLambda = new lambda.Function(this, 'UsersLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/users'),
      role: lambdaRole,
      environment: {
        USERS_TABLE: usersTable.tableName,
      },
    });

    const breaksLambda = new lambda.Function(this, 'BreaksLambda', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/breaks'),
      role: lambdaRole,
      environment: {
        BREAKS_TABLE: breaksTable.tableName,
        USERS_TABLE: usersTable.tableName,
      },
    });

    // Create API Gateway
    const api = new apigateway.RestApi(this, 'BreaksApi', {
      restApiName: 'Breaks Service',
      description: 'API for managing breaks and users',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      },
    });

    // Add Cognito authorizer
    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'BreaksAuthorizer', {
      cognitoUserPools: [userPool],
    });

    // Create API resources and methods
    const users = api.root.addResource('users');
    const breaks = api.root.addResource('breaks');

    // Users endpoints
    users.addMethod('GET', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
    });
    users.addMethod('POST', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
    });
    users.addMethod('PUT', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
    });
    users.addMethod('DELETE', new apigateway.LambdaIntegration(usersLambda), {
      authorizer,
    });

    // Breaks endpoints
    breaks.addMethod('GET', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
    });
    breaks.addMethod('POST', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
    });
    breaks.addMethod('PUT', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
    });
    breaks.addMethod('DELETE', new apigateway.LambdaIntegration(breaksLambda), {
      authorizer,
    });

    // Add Cognito triggers for user table synchronization
    const postConfirmationTrigger = new lambda.Function(this, 'PostConfirmationTrigger', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('lambda/triggers/post-confirmation'),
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