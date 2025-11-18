import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import { appName } from './backend-stack';
import { BackendStackProps } from './backend-stack';
import { Construct } from 'constructs';

interface WebAppStackProps extends BackendStackProps {
  // Add any additional props if needed
}

export function createWebAppStack(scope: Construct, props: WebAppStackProps) {
  const { environment } = props;

  // S3 bucket for web app static files
  const webAppBucket = new s3.Bucket(scope, `WebAppBucket${environment}`, {
    bucketName: `${appName.toLowerCase()}-webapp-${environment}`,
    removalPolicy: cdk.RemovalPolicy.DESTROY,
    autoDeleteObjects: true,
    publicReadAccess: false,
    blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
  });

  // CloudFront Origin Access Identity (OAI) for secure S3 access
  const originAccessIdentity = new cloudfront.OriginAccessIdentity(scope, `WebAppOAI${environment}`, {
    comment: `OAI for ${appName} web app ${environment}`,
  });

  // Grant CloudFront OAI read access to the bucket
  webAppBucket.grantRead(originAccessIdentity);

  // CloudFront distribution for web app
  const webAppDistribution = new cloudfront.Distribution(scope, `WebAppDistribution${environment}`, {
    defaultBehavior: {
      origin: new origins.S3Origin(webAppBucket, {
        originAccessIdentity,
      }),
      viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD,
      cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD,
      cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      compress: true,
    },
    defaultRootObject: 'index.html',
    errorResponses: [
      {
        httpStatus: 403,
        responseHttpStatus: 200,
        responsePagePath: '/index.html',
        ttl: cdk.Duration.minutes(0),
      },
      {
        httpStatus: 404,
        responseHttpStatus: 200,
        responsePagePath: '/index.html',
        ttl: cdk.Duration.minutes(0),
      },
    ],
    priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
    enableLogging: true,
    logBucket: new s3.Bucket(scope, `WebAppLogsBucket${environment}`, {
      bucketName: `${appName.toLowerCase()}-webapp-logs-${environment}`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      objectOwnership: s3.ObjectOwnership.OBJECT_WRITER,
    }),
    logFilePrefix: 'webapp-access-logs/',
  });

  return {
    webAppBucket,
    webAppDistribution,
  };
}

