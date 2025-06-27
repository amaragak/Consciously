import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { AwsCustomResource, AwsCustomResourcePolicy, PhysicalResourceId } from 'aws-cdk-lib/custom-resources';
import { Construct } from 'constructs';
import * as path from 'path';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import { createAuthStack } from './auth-stack';
import * as cr from 'aws-cdk-lib/custom-resources';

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

    const api = new apigateway.RestApi(this, 'RecoveryRoad API', {
      restApiName: 'RecoveryRoad API',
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
      shouldSeed: boolean;
      authorizer: apigateway.IAuthorizer | null;
    }

    function crudTableSetup(scope: Construct, props: CrudTableSetupProps) {
      const { api, name: nameRaw, shouldSeed, authorizer } = props;

      const name = nameRaw.toLocaleLowerCase();
      const capitalised = name[0].toUpperCase() + name.slice(1, name.length);

      // DynamoDB Table
      const table = new dynamodb.Table(scope, `${capitalised}Table`, {
        tableName: capitalised,
        partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
        billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      });

      // Lambda to handle the resource
      const crudLambda = new lambdaNodejs.NodejsFunction(scope, `${capitalised}Handler`, {
        entry: path.join(__dirname, `../lambda/${name}/handler.ts`),
        handler: 'handler',
        environment: {
          TABLE_NAME: table.tableName,
        },
      });
      table.grantReadWriteData(crudLambda);

      if (shouldSeed) {
        // Seed Lambda to populate the table once
        const seedLambda = new lambdaNodejs.NodejsFunction(scope, `Seed${capitalised}Lambda`, {
          entry: path.join(__dirname, `../lambda/seed/${name}.ts`),
          handler: 'handler',
          timeout: cdk.Duration.minutes(1),
          environment: {
            TABLE_NAME: table.tableName,
          },
        });
        table.grantWriteData(seedLambda);

        // Trigger seed lambda once on stack creation
        new cdk.CustomResource(scope, `Seed${capitalised}CustomResource`, {
          serviceToken: new cr.Provider(scope, `Seed${capitalised}Provider`, {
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

      const resourceWithId = resource.addResource('{id}');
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
    
    const { 
      table: usersTable, 
      lambda: usersLambda,
    } = crudTableSetup(this, { 
      api, 
      name: 'users', 
      shouldSeed: false,
      authorizer: null
    });

    const { userPool, userPoolClient } = createAuthStack(this, {
      environment,
      usersTable: usersTable,
      lambdaRole: lambdaRole,
    });

    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'Authorizer', {
      authorizerName: `${appName.toLowerCase()}-authorizer-${environment}`,
      cognitoUserPools: [userPool],
    });

    crudTableSetup(this, { api, name: 'breaks', shouldSeed: true, authorizer });
    crudTableSetup(this, { api, name: 'tabstash', shouldSeed: false, authorizer });
    crudTableSetup(this, { api, name: 'sitepreferences', shouldSeed: false, authorizer });
    crudTableSetup(this, { api, name: 'userpreferences', shouldSeed: false, authorizer });
    crudTableSetup(this, { api, name: 'userpreferences', shouldSeed: false, authorizer });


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

    // new cdk.CfnOutput(this, `${appName}AuthAPIEndpoint`, {
    //   value: authApi.url,
    //   description: 'API Gateway Auth Endpoint',
    //   exportName: `${appName}AuthAPIEndpoint`,
    // });

    // new cdk.CfnOutput(this, `${appName}BucketName`, {
    //   value: nextApp.bucket.bucketName,
    //   description: 'Website S3 Bucket Name',
    //   exportName: `${appName}BucketName`,
    // });

    // new cdk.CfnOutput(this, `${appName}DistributionDomainName`, {
    //   value: `https://${nextApp.distribution.distributionDomain}`,
    //   description: 'CloudFront Distribution Domain Name',
    //   exportName: `${appName}DistributionDomainName`,
    // });

    // new cdk.CfnOutput(this, `${appName}DistributionId`, {
    //   value: nextApp.distribution.distributionId,
    //   exportName: `${appName}DistributionId`,
    // });
  }
} 