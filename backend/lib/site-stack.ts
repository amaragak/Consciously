import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { BackendStackProps } from './backend-stack';
import { Construct } from 'constructs';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import cdk, { RemovalPolicy } from 'aws-cdk-lib';

type SiteStackProps = BackendStackProps & {
  // usersTableName: string;
  // lambdaRole: iam.IRole;
}

export function createSiteStack(scope: Construct, props: SiteStackProps) {

  // S3 Bucket WITHOUT websiteIndexDocument or websiteErrorDocument, and BLOCK ALL public access
  const websiteBucket = new s3.Bucket(scope, 'WebsiteBucket', {
    bucketName: 'recovery-road-website',
    publicReadAccess: false,
    blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    removalPolicy: RemovalPolicy.DESTROY,
    autoDeleteObjects: true,
  });

  // Create Origin Access Control (OAC)
  const originAccessControl = new cloudfront.CfnOriginAccessControl(scope, 'OAC', {
    originAccessControlConfig: {
      name: 'RecoveryRoadOAC',
      originAccessControlOriginType: 's3',
      signingBehavior: 'always',
      signingProtocol: 'sigv4',
      description: 'OAC for CloudFront to access S3',
    },
  });

  // CloudFront distribution
  const distribution = new cloudfront.CfnDistribution(scope, 'Distribution', {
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

  // Bucket policy to allow CloudFront OAC access
  websiteBucket.addToResourcePolicy(new iam.PolicyStatement({
    actions: ['s3:GetObject'],
    resources: [websiteBucket.arnForObjects('*')],
    principals: [new iam.ServicePrincipal('cloudfront.amazonaws.com')],
    conditions: {
      StringEquals: {
        // Use distribution ARN instead of distribution.ref
        'AWS:SourceArn': `arn:aws:cloudfront::${cdk.Stack.of(scope).account}:distribution/${distribution.attrId}`,
      },
    },
  }));

  return {
    websiteBucket,
    distribution,
  };
}