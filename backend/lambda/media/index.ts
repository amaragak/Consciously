import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createResponse } from '../utils/cors';

const s3Client = new S3Client({ region: process.env.AWS_REGION });
const BUCKET_NAME = process.env.MEDIA_BUCKET_NAME!;
const DISTRIBUTION_DOMAIN = process.env.MEDIA_DISTRIBUTION_DOMAIN!;

interface MediaFile {
  key: string;
  url: string;
  size?: number;
  lastModified?: Date;
  contentType?: string;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const { httpMethod, pathParameters, body } = event;
    const mediaId = pathParameters?.mediaId;

    // Handle OPTIONS requests
    if (httpMethod === 'OPTIONS') {
      return createResponse(200, { message: 'OK' });
    }

    switch (httpMethod) {
      case 'POST':
        // Generate presigned URL for upload
        return await generatePresignedUrl(body);
      
      case 'GET':
        if (mediaId) {
          // Get specific media file info
          return await getMediaInfo(mediaId);
        } else {
          // List all media files
          return await listMediaFiles();
        }
      
      case 'DELETE':
        if (mediaId) {
          // Delete specific media file
          return await deleteMediaFile(mediaId);
        }
        return createResponse(400, { error: 'Media ID required for deletion' });
      
      default:
        return createResponse(405, { error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error in media handler:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function generatePresignedUrl(body: string | null): Promise<APIGatewayProxyResult> {
  try {
    if (!body) {
      return createResponse(400, { error: 'Request body required' });
    }

    const { fileName, contentType, fileSize } = JSON.parse(body);
    
    if (!fileName || !contentType) {
      return createResponse(400, { error: 'fileName and contentType are required' });
    }

    // Generate a unique key for the file
    const timestamp = Date.now();
    const key = `uploads/${timestamp}-${fileName}`;

    // Create presigned URL for PUT operation
    const putObjectCommand = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
      ContentLength: fileSize,
    });

    const presignedUrl = await getSignedUrl(s3Client, putObjectCommand, {
      expiresIn: 3600, // 1 hour
    });

    const mediaUrl = `https://${DISTRIBUTION_DOMAIN}/${key}`;

    return createResponse(200, {
      presignedUrl,
      mediaUrl,
      key,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return createResponse(500, { error: 'Failed to generate presigned URL' });
  }
}

async function listMediaFiles(): Promise<APIGatewayProxyResult> {
  try {
    const listCommand = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      MaxKeys: 100,
    });

    const response = await s3Client.send(listCommand);
    
    if (!response.Contents) {
      return createResponse(200, { files: [] });
    }

    const files: MediaFile[] = response.Contents.map((obj: any) => ({
      key: obj.Key!,
      url: `https://${DISTRIBUTION_DOMAIN}/${obj.Key}`,
      size: obj.Size,
      lastModified: obj.LastModified,
    }));

    return createResponse(200, { files });
  } catch (error) {
    console.error('Error listing media files:', error);
    return createResponse(500, { error: 'Failed to list media files' });
  }
}

async function getMediaInfo(mediaId: string): Promise<APIGatewayProxyResult> {
  try {
    const headCommand = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: mediaId,
    });

    const response = await s3Client.send(headCommand);
    
    const mediaFile: MediaFile = {
      key: mediaId,
      url: `https://${DISTRIBUTION_DOMAIN}/${mediaId}`,
      size: response.ContentLength,
      lastModified: response.LastModified,
      contentType: response.ContentType,
    };

    return createResponse(200, mediaFile);
  } catch (error) {
    console.error('Error getting media info:', error);
    return createResponse(404, { error: 'Media file not found' });
  }
}

async function deleteMediaFile(mediaId: string): Promise<APIGatewayProxyResult> {
  try {
    const deleteCommand = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: mediaId,
    });

    await s3Client.send(deleteCommand);

    return createResponse(200, { message: 'Media file deleted successfully' });
  } catch (error) {
    console.error('Error deleting media file:', error);
    return createResponse(500, { error: 'Failed to delete media file' });
  }
} 