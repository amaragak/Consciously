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
    const mediaId = pathParameters?.mediaId ? decodeURIComponent(pathParameters.mediaId) : undefined;

    // Handle OPTIONS requests for CORS preflight
    if (httpMethod === 'OPTIONS') {
      return {
        statusCode: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token,Origin,Accept',
          'Access-Control-Allow-Methods': 'OPTIONS,GET,POST,PUT,DELETE',
          'Access-Control-Max-Age': '86400',
        },
        body: JSON.stringify({ 
          message: 'OK',
          cors: 'preflight-success'
        }),
      };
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
          return await listMediaFiles(event);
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

    const { fileName, contentType, fileSize, folder } = JSON.parse(body);
    
    if (!fileName || !contentType) {
      return createResponse(400, { error: 'fileName and contentType are required' });
    }

    // Validate folder parameter if provided
    const allowedFolders = [
      // Existing folders
      'video', 
      'audio', 
      'uploads', 
      'Breakcard',
      'blog',
      
      // Audio/Soundscapes folders
      'audio/soundscapes',
      'audio/soundscapes/Original',
      'audio/soundscapes/Binaural',
      'audio/soundscapes/Chakras',
      'audio/soundscapes/Fire',
      'audio/soundscapes/Instrumental',
      'audio/soundscapes/Nature',
      'audio/soundscapes/Noise',
      'audio/soundscapes/Vinyl',
      
      // Themes folders
      'themes',
      'themes/space',
      'themes/nature',
      'themes/spiritual',
      'themes/illustration',
      'themes/beatific',
      'themes/misc',
      'themes/auras'
    ];
    
    if (folder && !allowedFolders.includes(folder)) {
      return createResponse(400, { 
        error: `Invalid folder specified. Allowed folders: ${allowedFolders.join(', ')}` 
      });
    }

    // Generate a unique key for the file
    const key = folder ? `${folder}/${fileName}` : `uploads/${fileName}`;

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
      folder: folder || 'uploads',
      expiresIn: 3600,
    });
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return createResponse(500, { error: 'Failed to generate presigned URL' });
  }
}

async function listMediaFiles(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    // Get query parameters
    const folder = event.queryStringParameters?.folder;
    const limit = event.queryStringParameters?.limit ? parseInt(event.queryStringParameters.limit) : 1000; // Default to 1000, max 1000
    const continuationToken = event.queryStringParameters?.continuationToken;
    
    const listCommand = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: folder ? `${folder}/` : undefined,
      MaxKeys: Math.min(limit, 1000), // S3 max is 1000, but we allow custom limit up to 1000
      ContinuationToken: continuationToken,
    });

    const response = await s3Client.send(listCommand);
    
    if (!response.Contents) {
      return createResponse(200, { 
        files: [],
        pagination: {
          hasMore: false,
          nextContinuationToken: null,
          totalFiles: 0
        }
      });
    }

    const files: MediaFile[] = response.Contents.map((obj: any) => ({
      key: obj.Key!,
      url: `https://${DISTRIBUTION_DOMAIN}/${obj.Key}`,
      size: obj.Size,
      lastModified: obj.LastModified,
    }));

    return createResponse(200, { 
      files,
      pagination: {
        hasMore: !!response.NextContinuationToken,
        nextContinuationToken: response.NextContinuationToken || null,
        totalFiles: files.length,
        isTruncated: response.IsTruncated || false
      }
    });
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