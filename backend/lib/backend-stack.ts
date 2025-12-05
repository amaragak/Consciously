import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import * as path from 'path';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import { createAuthStack } from './auth-stack';
import { createMediaStack } from './media-stack';
import { createWebAppStack } from './webapp-stack';
import * as cr from 'aws-cdk-lib/custom-resources';
import { Nextjs } from 'cdk-nextjs-standalone';

export const appName = 'ConciouslyExtension';

export interface BackendStackProps extends cdk.StackProps {
  environment: string;
}

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: BackendStackProps) {
    super(scope, id, props);

    const forceSeed = this.node.tryGetContext('seed') === 'false';

    const { environment } = props;

    const lambdaRole = new iam.Role(this, 'LambdaRole', {
      roleName: `${appName.toLowerCase()}-lambda-role-${environment}`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    const api = new apigateway.RestApi(this, `ConciouslyAPI${environment}`, {
      restApiName: `Conciously API ${environment}`,
      defaultCorsPreflightOptions: {
        allowOrigins: ['*'],
        allowMethods: ['*'],
        allowHeaders: ['*']
      },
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

    interface CrudTableSetupProps {
      api: apigateway.RestApi;
      name: string;
      pk: string;
      sk?: string;
      pathParam: string;
      shouldSeed: boolean;
      authorizer: apigateway.IAuthorizer | null;
      additionalEnvs?: Record<string, string>;
      gsi?: {
        name: string;
        partitionKey: string;
        sortKey: string;
      };
    }

    function crudTableSetup(scope: Construct, props: CrudTableSetupProps) {
      const { api, name: nameRaw, pk, sk, pathParam, shouldSeed, authorizer, additionalEnvs, gsi } = props;

      const name = nameRaw.toLocaleLowerCase();
      const capitalised = name[0].toUpperCase() + name.slice(1, name.length);

      // DynamoDB Table
      const table = new dynamodb.Table(scope, `${capitalised}Table${environment}`, {
        tableName: `${capitalised}${environment}`,
        partitionKey: { name: pk, type: dynamodb.AttributeType.STRING },
        billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
        sortKey: sk ? { name: sk, type: dynamodb.AttributeType.STRING } : undefined,
      });

      // Lambda to handle the resource
      const crudLambda = new lambdaNodejs.NodejsFunction(scope, `${capitalised}Handler${environment}`, {
        entry: path.join(__dirname, `../lambda/${name}/index.ts`),
        handler: 'handler',
        environment: {
          TABLE_NAME: table.tableName,
          ...additionalEnvs,
        },
      });
      table.grantReadWriteData(crudLambda);

      if (gsi) {
        table.addGlobalSecondaryIndex({
          indexName: gsi.name,
          partitionKey: { name: gsi.partitionKey, type: dynamodb.AttributeType.STRING },
          sortKey: { name: gsi.sortKey, type: dynamodb.AttributeType.STRING },
        });
      }

      if (shouldSeed) {
        // Seed Lambda to populate the table once
        const seedLambda = new lambdaNodejs.NodejsFunction(scope, `Seed${capitalised}Lambda${environment}`, {
          entry: path.join(__dirname, `../lambda/seed/${name}/index.ts`),
          handler: 'handler',
          timeout: cdk.Duration.minutes(1),
          environment: {
            TABLE_NAME: table.tableName,
          },
        });
        table.grantWriteData(seedLambda);

        // Trigger seed lambda once on stack creation
        new cdk.CustomResource(scope, `Seed${capitalised}CustomResource${environment}`, {
          serviceToken: new cr.Provider(scope, `Seed${capitalised}Provider${environment}`, {
            onEventHandler: seedLambda,
          }).serviceToken,
          properties: {
            forceSeed: forceSeed ? 'true' : 'false',
          }
        });
      }

      const resource = api.root.addResource(name);
      const methodOptions = authorizer ? { authorizer } : undefined;

      resource.addMethod('GET', new apigateway.LambdaIntegration(crudLambda), methodOptions);    // List
      resource.addMethod('POST', new apigateway.LambdaIntegration(crudLambda), methodOptions);   // Create

      const resourceWithId = resource.addResource(`{${pathParam}}`);
      resourceWithId.addMethod('GET', new apigateway.LambdaIntegration(crudLambda), methodOptions);     // Get by ID
      resourceWithId.addMethod('PUT', new apigateway.LambdaIntegration(crudLambda), methodOptions);     // Update
      resourceWithId.addMethod('DELETE', new apigateway.LambdaIntegration(crudLambda), methodOptions);  // Delete

      addCorsOptions(resource);
      addCorsOptions(resourceWithId);

      // Return the resources for external use
      return {
        table,
        lambda: crudLambda,
        resource,
        resourceWithId,
      };
    }

    // USERS TABLE
    const {
      table: usersTable,
      lambda: usersLambda,
    } = crudTableSetup(this, {
      api,
      name: 'users',
      pk: 'userId',
      pathParam: 'userId',
      shouldSeed: false,
      authorizer: null,
    });

    const { userPool, userPoolClient } = createAuthStack(this, {
      environment,
      usersTable: usersTable,
      lambdaRole: lambdaRole,
    });

    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, `Authorizer${environment}`, {
      authorizerName: `${appName.toLowerCase()}-authorizer-${environment}`,
      cognitoUserPools: [userPool],
    });

    // BREAKS TABLE
    const { table: breaksTable } = crudTableSetup(this, {
      api,
      name: 'breaks',
      pk: 'breakId',
      pathParam: 'breakId',
      shouldSeed: true,
      authorizer,
      additionalEnvs: {
        USERS_TABLE: usersTable.tableName,
      },
    });

    // TABSTASH TABLE
    crudTableSetup(this, {
      api,
      name: 'tabstash',
      pk: 'userId',
      sk: 'tabId',
      pathParam: 'tabId',
      shouldSeed: false,
      authorizer,
    });

    // SITEPREFERENCES TABLE
    crudTableSetup(this, {
      api,
      name: 'sitepreferences',
      pk: 'userId',
      pathParam: 'userId',
      shouldSeed: false,
      authorizer,
    });

    // USERPREFERENCES TABLE
    crudTableSetup(this, {
      api,
      name: 'userpreferences',
      pk: 'userId',
      pathParam: 'userId',
      shouldSeed: false,
      authorizer,
    });

    // FOCUSSESSIONS TABLE
    crudTableSetup(this, {
      api,
      name: 'focussessions',
      pk: 'userId',
      sk: 'sessionId',
      pathParam: 'sessionId',
      shouldSeed: false,
      authorizer,
      gsi: {
        name: 'userId-startTime-index',
        partitionKey: 'userId',
        sortKey: 'startTime',
      },
    });

    // FOCUSSTATS TABLE - Enhanced analytics for focus sessions
    // Set up without authorizer so GET requests work for unauthenticated users (seeded data)
    // Write operations (POST/PUT/DELETE) are protected in the Lambda handler
    crudTableSetup(this, {
      api,
      name: 'focusstats',
      pk: 'userId',
      sk: 'sessionId',
      pathParam: 'sessionId',
      shouldSeed: true,
      authorizer: null, // No authorizer - Lambda handler checks auth for write ops
      gsi: {
        name: 'userId-date-index',
        partitionKey: 'userId',
        sortKey: 'date',
      },
    });

    // BREAKSTATS TABLE - Enhanced analytics for break sessions
    crudTableSetup(this, {
      api,
      name: 'breakstats',
      pk: 'userId',
      sk: 'sessionId',
      pathParam: 'sessionId',
      shouldSeed: false,
      authorizer,
      gsi: {
        name: 'userId-date-index',
        partitionKey: 'userId',
        sortKey: 'date',
      },
    });

    // NOTES TABLE - Rich text notes with date tracking
    crudTableSetup(this, {
      api,
      name: 'notes',
      pk: 'userId',
      sk: 'noteId',
      pathParam: 'noteId',
      shouldSeed: false,
      authorizer,
      gsi: {
        name: 'userId-createdAt-index',
        partitionKey: 'userId',
        sortKey: 'createdAt',
      },
    });

    // TASKS TABLE - Task management for Level 2 integration
    crudTableSetup(this, {
      api,
      name: 'tasks',
      pk: 'userId',
      sk: 'taskId',
      pathParam: 'taskId',
      shouldSeed: false,
      authorizer,
      gsi: {
        name: 'userId-createdAt-index',
        partitionKey: 'userId',
        sortKey: 'createdAt',
      },
    });

    // GRATITUDE TABLE - Gratitude journal entries
    crudTableSetup(this, {
      api,
      name: 'gratitude',
      pk: 'userId',
      sk: 'entryId',
      pathParam: 'entryId',
      shouldSeed: false,
      authorizer,
      gsi: {
        name: 'userId-date-index',
        partitionKey: 'userId',
        sortKey: 'date',
      },
    });

    // const webAppFrontend = new Nextjs(this, `${appName.toLowerCase()}-nextjs-${environment}`, {
    //   nextjsPath: path.join(__dirname, '../../frontend/webapp'),
    //   environment: {
    //     NEXT_PUBLIC_API_URL: `https://${api.url}`,
    //     // NEXT_PUBLIC_AUTH_API_URL: `https://${authStack.authApi.url}`,
    //     NEXT_PUBLIC_REGION: this.region, // region
    //     NEXT_PUBLIC_USER_POOL_ID: userPool.userPoolId, // Cognito User Pool ID
    //     NEXT_PUBLIC_USER_POOL_CLIENT_ID: userPoolClient.userPoolClientId, // Cognito Client ID
    //     NEXT_PUBLIC_MANDATORY_SIGN_IN: 'false', // Use true or false depending on the setup
    //   },
    //   buildCommand: 'npm install && npx @opennextjs/aws@latest build'
    // });

    const { mediaBucket, mediaDistribution, mediaSyncLambda } = createMediaStack(this, {
      environment,
      api,
      authorizer,
      addCorsOptions,
      breaksTable,
    });

    const { webAppBucket, webAppDistribution } = createWebAppStack(this, {
      environment,
    });

    // Theme Discovery Lambda Function
    const themeDiscoveryLambda = new lambdaNodejs.NodejsFunction(this, `ThemeDiscoveryHandler${environment}`, {
      entry: path.join(__dirname, '../lambda/theme-discovery/index.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_18_X,
      environment: {
        BUCKET_NAME: mediaBucket.bucketName,
      },
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
    });

    // Grant S3 list permissions to theme discovery
    mediaBucket.grantRead(themeDiscoveryLambda);

    // Add theme discovery endpoint to API Gateway
    const themeDiscoveryResource = api.root.addResource('theme-discovery');
    addCorsOptions(themeDiscoveryResource);
    
    themeDiscoveryResource.addMethod('GET', new apigateway.LambdaIntegration(themeDiscoveryLambda), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });



    new cdk.CfnOutput(this, `${appName}UserPoolId${environment}`, {
      value: userPool.userPoolId,
      description: 'Cognito User Pool ID',
      exportName: `${appName}UserPoolId${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}UserPoolClientId${environment}`, {
      value: userPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID',
      exportName: `${appName}UserPoolClientId${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}APIEndpoint${environment}`, {
      value: api.url,
      description: 'API Gateway Endpoint',
      exportName: `${appName}APIEndpoint${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}WebAppUrl${environment}`, {
      value: `https://${webAppDistribution.distributionDomainName}`,
      description: 'Web App URL',
      exportName: `${appName}WebAppUrl${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}DistributionId${environment}`, {
      value: webAppDistribution.distributionId,
      description: 'Web App Distribution ID',
      exportName: `${appName}DistributionId${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}WebAppBucketName${environment}`, {
      value: webAppBucket.bucketName,
      description: 'Web App Bucket Name',
      exportName: `${appName}WebAppBucketName${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}MediaUrl${environment}`, {
      value: `https://${mediaDistribution.distributionDomainName}`,
      description: 'CloudFront Media Distribution URL',
      exportName: `${appName}MediaUrl${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}MediaBucketName${environment}`, {
      value: mediaBucket.bucketName,
      description: 'S3 Media Bucket Name',
      exportName: `${appName}MediaBucketName${environment}`,
    });

    new cdk.CfnOutput(this, `${appName}MediaDistributionId${environment}`, {
      value: mediaDistribution.distributionId,
      description: 'CloudFront Media Distribution ID',
      exportName: `${appName}MediaDistributionId${environment}`,
    });
  }
} 