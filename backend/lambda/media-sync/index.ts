import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { DynamoDB } from 'aws-sdk';
import { createResponse } from '../utils/cors';

const s3Client = new S3Client({ region: process.env.AWS_REGION });
const dynamoDB = new DynamoDB.DocumentClient();

const BUCKET_NAME = process.env.MEDIA_BUCKET_NAME!;
const DISTRIBUTION_DOMAIN = process.env.MEDIA_DISTRIBUTION_DOMAIN!;
const BREAKS_TABLE = process.env.BREAKS_TABLE_NAME!;

interface MediaFile {
  key: string;
  url: string;
  type: 'video' | 'audio';
  fileName: string;
}

interface Break {
  breakId: string;
  breakName: string;
  videourl?: string;
  audiourl?: string;
  [key: string]: any;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const { httpMethod } = event;

    if (httpMethod === 'OPTIONS') {
      return createResponse(200, { message: 'OK' });
    }

    if (httpMethod === 'POST') {
      return await syncMediaToBreaks();
    }

    return createResponse(405, { error: 'Method not allowed' });
  } catch (error) {
    console.error('Error in media sync handler:', error);
    return createResponse(500, { error: 'Internal server error' });
  }
};

async function syncMediaToBreaks(): Promise<APIGatewayProxyResult> {
  try {
    console.log('Starting media sync process...');
    
    // Step 1: Get all media files from S3
    const mediaFiles = await getMediaFiles();
    console.log(`Found ${mediaFiles.length} media files`);
    
    // Step 2: Get all breaks from DynamoDB
    const breaks = await getAllBreaks();
    console.log(`Found ${breaks.length} breaks`);
    
    // Step 3: Match and update breaks
    const updateResults = await matchAndUpdateBreaks(mediaFiles, breaks);
    
    return createResponse(200, {
      message: 'Media sync completed successfully',
      results: updateResults
    });
  } catch (error) {
    console.error('Error in syncMediaToBreaks:', error);
    return createResponse(500, { error: 'Failed to sync media to breaks' });
  }
}

async function getMediaFiles(): Promise<MediaFile[]> {
  const mediaFiles: MediaFile[] = [];
  
  try {
    // Get video files
    const videoCommand = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: 'video/',
      MaxKeys: 1000,
    });
    
    const videoResponse = await s3Client.send(videoCommand);
    if (videoResponse.Contents) {
      for (const obj of videoResponse.Contents) {
        if (obj.Key && obj.Key.endsWith('.mp4')) {
          const fileName = decodeURIComponent(obj.Key.replace('video/', '').replace('.mp4', ''));
          mediaFiles.push({
            key: obj.Key,
            url: `https://${DISTRIBUTION_DOMAIN}/${obj.Key}`,
            type: 'video',
            fileName: fileName
          });
        }
      }
    }
    
    // Get audio files
    const audioCommand = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: 'audio/',
      MaxKeys: 1000,
    });
    
    const audioResponse = await s3Client.send(audioCommand);
    if (audioResponse.Contents) {
      for (const obj of audioResponse.Contents) {
        if (obj.Key && obj.Key.endsWith('.mp3')) {
          const fileName = decodeURIComponent(obj.Key.replace('audio/', '').replace('.mp3', ''));
          mediaFiles.push({
            key: obj.Key,
            url: `https://${DISTRIBUTION_DOMAIN}/${obj.Key}`,
            type: 'audio',
            fileName: fileName
          });
        }
      }
    }
    
    console.log('Media files found:', mediaFiles.map(f => ({ fileName: f.fileName, type: f.type })));
    return mediaFiles;
  } catch (error) {
    console.error('Error getting media files:', error);
    throw error;
  }
}

async function getAllBreaks(): Promise<Break[]> {
  try {
    const result = await dynamoDB.scan({
      TableName: BREAKS_TABLE,
    }).promise();
    
    return result.Items as Break[];
  } catch (error) {
    console.error('Error getting breaks:', error);
    throw error;
  }
}

async function matchAndUpdateBreaks(mediaFiles: MediaFile[], breaks: Break[]): Promise<any[]> {
  const updateResults = [];
  
  for (const breakItem of breaks) {
    const updates: any = {};
    let hasUpdates = false;
    
    // Find matching video
    const matchingVideo = mediaFiles.find(media => 
      media.type === 'video' && 
      normalizeTitle(media.fileName) === normalizeTitle(breakItem.breakName)
    );
    
    if (matchingVideo && breakItem.videourl !== matchingVideo.url) {
      updates.videourl = matchingVideo.url;
      hasUpdates = true;
      console.log(`Matched video: "${matchingVideo.fileName}" -> "${breakItem.breakName}"`);
    }
    
    // Find matching audio
    const matchingAudio = mediaFiles.find(media => 
      media.type === 'audio' && 
      normalizeTitle(media.fileName) === normalizeTitle(breakItem.breakName)
    );
    
    if (matchingAudio && breakItem.audiourl !== matchingAudio.url) {
      updates.audiourl = matchingAudio.url;
      hasUpdates = true;
      console.log(`Matched audio: "${matchingAudio.fileName}" -> "${breakItem.breakName}"`);
    }
    
    // Update the break if there are changes
    if (hasUpdates) {
      try {
        const updateExpression = 'set ' + Object.keys(updates)
          .map(key => `#${key} = :${key}`)
          .join(', ');
        
        const expressionAttributeNames = Object.keys(updates)
          .reduce((acc, key) => ({ ...acc, [`#${key}`]: key }), {});
        
        const expressionAttributeValues = Object.entries(updates)
          .reduce((acc, [key, value]) => ({ ...acc, [`:${key}`]: value }), {});
        
        await dynamoDB.update({
          TableName: BREAKS_TABLE,
          Key: { breakId: breakItem.breakId },
          UpdateExpression: updateExpression,
          ExpressionAttributeNames: expressionAttributeNames,
          ExpressionAttributeValues: expressionAttributeValues,
        }).promise();
        
        updateResults.push({
          breakId: breakItem.breakId,
          breakName: breakItem.breakName,
          updates: updates,
          status: 'success'
        });
        
        console.log(`Updated break "${breakItem.breakName}" with:`, updates);
      } catch (error) {
        console.error(`Error updating break ${breakItem.breakId}:`, error);
        updateResults.push({
          breakId: breakItem.breakId,
          breakName: breakItem.breakName,
          updates: updates,
          status: 'error',
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
  }
  
  return updateResults;
}

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '') // Remove special characters
    .replace(/\s+/g, ' ') // Normalize spaces
    .replace(/\s/g, ''); // Remove all spaces for comparison
} 