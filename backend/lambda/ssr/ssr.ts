import { CloudFrontRequestEvent, CloudFrontRequestResult } from 'aws-lambda';
import { S3 } from 'aws-sdk';

const s3 = new S3();
const BUCKET_NAME = process.env.BUCKET_NAME!;

export const handler = async (event: CloudFrontRequestEvent): Promise<CloudFrontRequestResult> => {
  const request = event.Records[0].cf.request;
  const uri = request.uri;

  // Serve static files directly from S3
  if (uri.includes('.') || uri.startsWith('/api/')) {
    return request;
  }

  // For SPA routes, serve index.html
  request.uri = '/index.html';
  return request;
}; 