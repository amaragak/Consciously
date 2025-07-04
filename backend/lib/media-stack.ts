import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { appName } from './backend-stack';
import { BackendStackProps } from './backend-stack';
import { Construct } from 'constructs';
import * as path from 'path';

interface MediaStackProps extends BackendStackProps {
  api: apigateway.RestApi;
  authorizer: apigateway.IAuthorizer;
  addCorsOptions: (apiResource: apigateway.IResource) => void;
  breaksTable: any; // DynamoDB table reference
}

export function createMediaStack(scope: Construct, props: MediaStackProps) {
  const { environment, api, authorizer, addCorsOptions, breaksTable } = props;

  // Media bucket for video and audio files
  const mediaBucket = new s3.Bucket(scope, `MediaBucket${environment}`, {
    bucketName: `${appName.toLowerCase()}-media-${environment}`,
    removalPolicy: cdk.RemovalPolicy.DESTROY,
    autoDeleteObjects: true,
    publicReadAccess: false,
    blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    cors: [
      {
        allowedMethods: [
          s3.HttpMethods.GET,
          s3.HttpMethods.HEAD,
          s3.HttpMethods.PUT,
          s3.HttpMethods.POST,
          s3.HttpMethods.DELETE,
        ],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
        exposedHeaders: [
          'ETag',
          'Content-Length',
          'Content-Range',
          'Accept-Ranges',
        ],
        maxAge: 3000,
      },
    ],
  });

  // CloudFront distribution for media streaming
  const mediaDistribution = new cloudfront.Distribution(scope, `MediaDistribution${environment}`, {
    defaultBehavior: {
      origin: new origins.S3Origin(mediaBucket, {
        originAccessIdentity: new cloudfront.OriginAccessIdentity(scope, `MediaOAI${environment}`, {
          comment: `OAI for ${appName} media bucket ${environment}`,
        }),
      }),
      responseHeadersPolicy: new cloudfront.ResponseHeadersPolicy(scope, `MediaResponseHeaders${environment}`, {
      responseHeadersPolicyName: `${appName.toLowerCase()}-media-response-headers-${environment}`,
      comment: 'CORS headers for media files',
      corsBehavior: {
        accessControlAllowCredentials: false,
        accessControlAllowHeaders: ['*'],
        accessControlAllowMethods: ['GET', 'HEAD', 'OPTIONS'],
        accessControlAllowOrigins: ['*'],
        accessControlExposeHeaders: ['ETag', 'Content-Length', 'Content-Range', 'Accept-Ranges'],
        accessControlMaxAge: cdk.Duration.seconds(86400),
        originOverride: true,
      },
    }),
      viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
      cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
      cachePolicy: new cloudfront.CachePolicy(scope, `MediaCachePolicy${environment}`, {
        cachePolicyName: `${appName.toLowerCase()}-media-cache-${environment}`,
        comment: 'Cache policy for media files with range request support',
        defaultTtl: cdk.Duration.hours(24),
        maxTtl: cdk.Duration.days(365),
        minTtl: cdk.Duration.seconds(0),
        headerBehavior: cloudfront.CacheHeaderBehavior.allowList(
          'Accept-Ranges',
          'Content-Length',
          'Content-Range',
          'ETag',
          'Last-Modified'
        ),
        queryStringBehavior: cloudfront.CacheQueryStringBehavior.all(),
        enableAcceptEncodingGzip: true,
        enableAcceptEncodingBrotli: true,
      }),
      originRequestPolicy: new cloudfront.OriginRequestPolicy(scope, `MediaOriginRequestPolicy${environment}`, {
        originRequestPolicyName: `${appName.toLowerCase()}-media-origin-request-${environment}`,
        comment: 'Origin request policy for media files',
        headerBehavior: cloudfront.OriginRequestHeaderBehavior.allowList(
          'Origin',
          'Access-Control-Request-Method',
          'Access-Control-Request-Headers',
          'Range'
        ),
        queryStringBehavior: cloudfront.OriginRequestQueryStringBehavior.all(),
      }),
    },
    additionalBehaviors: {
      // Special behavior for video files with better caching
      '*.mp4': {
        origin: new origins.S3Origin(mediaBucket, {
          originAccessIdentity: new cloudfront.OriginAccessIdentity(scope, `VideoOAI${environment}`, {
            comment: `OAI for ${appName} video files ${environment}`,
          }),
        }),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
        cachePolicy: new cloudfront.CachePolicy(scope, `VideoCachePolicy${environment}`, {
          cachePolicyName: `${appName.toLowerCase()}-video-cache-${environment}`,
          comment: 'Cache policy optimized for video streaming',
          defaultTtl: cdk.Duration.days(7),
          maxTtl: cdk.Duration.days(30),
          minTtl: cdk.Duration.seconds(0),
          headerBehavior: cloudfront.CacheHeaderBehavior.allowList(
            'Accept-Ranges',
            'Content-Length',
            'Content-Range',
            'ETag',
            'Last-Modified'
          ),
          queryStringBehavior: cloudfront.CacheQueryStringBehavior.all(),
          enableAcceptEncodingGzip: false, // Don't compress video files
          enableAcceptEncodingBrotli: false,
        }),
        originRequestPolicy: new cloudfront.OriginRequestPolicy(scope, `VideoOriginRequestPolicy${environment}`, {
          originRequestPolicyName: `${appName.toLowerCase()}-video-origin-request-${environment}`,
          comment: 'Origin request policy for video streaming',
          headerBehavior: cloudfront.OriginRequestHeaderBehavior.allowList(
            'Origin',
            'Access-Control-Request-Method',
            'Access-Control-Request-Headers',
            'Range'
          ),
          queryStringBehavior: cloudfront.OriginRequestQueryStringBehavior.all(),
        }),
      },
      // Special behavior for audio files
      '*.mp3': {
        origin: new origins.S3Origin(mediaBucket, {
          originAccessIdentity: new cloudfront.OriginAccessIdentity(scope, `AudioOAI${environment}`, {
            comment: `OAI for ${appName} audio files ${environment}`,
          }),
        }),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
        cachePolicy: new cloudfront.CachePolicy(scope, `AudioCachePolicy${environment}`, {
          cachePolicyName: `${appName.toLowerCase()}-audio-cache-${environment}`,
          comment: 'Cache policy optimized for audio streaming',
          defaultTtl: cdk.Duration.days(3),
          maxTtl: cdk.Duration.days(14),
          minTtl: cdk.Duration.seconds(0),
          headerBehavior: cloudfront.CacheHeaderBehavior.allowList(
            'Accept-Ranges',
            'Content-Length',
            'Content-Range',
            'ETag',
            'Last-Modified'
          ),
          queryStringBehavior: cloudfront.CacheQueryStringBehavior.all(),
          enableAcceptEncodingGzip: true,
          enableAcceptEncodingBrotli: true,
        }),
        originRequestPolicy: new cloudfront.OriginRequestPolicy(scope, `AudioOriginRequestPolicy${environment}`, {
          originRequestPolicyName: `${appName.toLowerCase()}-audio-origin-request-${environment}`,
          comment: 'Origin request policy for audio streaming',
          headerBehavior: cloudfront.OriginRequestHeaderBehavior.allowList(
            'Origin',
            'Access-Control-Request-Method',
            'Access-Control-Request-Headers',
            'Range'
          ),
          queryStringBehavior: cloudfront.OriginRequestQueryStringBehavior.all(),
        }),
      },
    },
    priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
    enableLogging: true,
    logBucket: new s3.Bucket(scope, `MediaLogsBucket${environment}`, {
      bucketName: `${appName.toLowerCase()}-media-logs-${environment}`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      objectOwnership: s3.ObjectOwnership.OBJECT_WRITER,
    }),
    logFilePrefix: 'media-access-logs/',
  });

  // Create a Lambda function for media upload with presigned URLs
  const mediaUploadLambda = new lambdaNodejs.NodejsFunction(scope, `MediaUploadHandler${environment}`, {
    entry: path.join(__dirname, '../lambda/media/index.ts'),
    handler: 'handler',
    environment: {
      MEDIA_BUCKET_NAME: mediaBucket.bucketName,
      MEDIA_DISTRIBUTION_DOMAIN: mediaDistribution.distributionDomainName,
    },
    timeout: cdk.Duration.seconds(30),
  });

  // Grant permissions to the media upload Lambda
  mediaBucket.grantReadWrite(mediaUploadLambda);

  // Add media endpoints to API Gateway
  const mediaResource = api.root.addResource('media');
  const mediaMethodOptions = { authorizer };

  mediaResource.addMethod('POST', new apigateway.LambdaIntegration(mediaUploadLambda), mediaMethodOptions); // Get presigned URL
  mediaResource.addMethod('GET', new apigateway.LambdaIntegration(mediaUploadLambda), mediaMethodOptions);  // List media files

  const mediaWithId = mediaResource.addResource('{mediaId}');
  mediaWithId.addMethod('GET', new apigateway.LambdaIntegration(mediaUploadLambda), mediaMethodOptions);   // Get media info
  mediaWithId.addMethod('DELETE', new apigateway.LambdaIntegration(mediaUploadLambda), mediaMethodOptions); // Delete media

  addCorsOptions(mediaResource);
  addCorsOptions(mediaWithId);

  // Create media sync Lambda function
  const mediaSyncLambda = new lambdaNodejs.NodejsFunction(scope, `MediaSyncHandler${environment}`, {
    entry: path.join(__dirname, '../lambda/media-sync/index.ts'),
    handler: 'handler',
    environment: {
      MEDIA_BUCKET_NAME: mediaBucket.bucketName,
      MEDIA_DISTRIBUTION_DOMAIN: mediaDistribution.distributionDomainName,
      BREAKS_TABLE_NAME: breaksTable.tableName,
    },
    timeout: cdk.Duration.minutes(5),
  });

  // Grant permissions to the media sync Lambda
  mediaBucket.grantRead(mediaSyncLambda);
  breaksTable.grantReadWriteData(mediaSyncLambda);

  // Add media sync endpoint to API Gateway
  const mediaSyncResource = api.root.addResource('media-sync');
  mediaSyncResource.addMethod('POST', new apigateway.LambdaIntegration(mediaSyncLambda), { authorizer });
  addCorsOptions(mediaSyncResource);

  return { mediaBucket, mediaDistribution, mediaUploadLambda, mediaSyncLambda };
}
