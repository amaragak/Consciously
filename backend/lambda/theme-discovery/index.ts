import { APIGatewayProxyHandler } from 'aws-lambda';
import { S3 } from 'aws-sdk';

const s3 = new S3();
const BUCKET_NAME = process.env.BUCKET_NAME || 'conciouslyextension-media-dev';

interface ThemeInfo {
  name: string;
  displayName: string;
  category: string;
  filename: string;
  hasThumbnail: boolean;
  thumbnailUrl?: string;
  hdUrl?: string;
}

export const handler: APIGatewayProxyHandler = async (event) => {
  console.log('Theme discovery started');
  console.log('Event:', JSON.stringify(event, null, 2));

  try {
    // Get query parameters
    const { category } = event.queryStringParameters || {};
    
    if (!category) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'GET, OPTIONS'
        },
        body: JSON.stringify({
          error: 'Missing required parameter: category'
        })
      };
    }

    console.log(`Discovering themes for category: ${category}`);

    // List all objects in the thumbnails/{category} folder (this is what the UI displays)
    const thumbnailsPrefix = `thumbnails/${category}/`;
    const thumbnailsResponse = await s3.listObjectsV2({
      Bucket: BUCKET_NAME,
      Prefix: thumbnailsPrefix,
      Delimiter: '/'
    }).promise();

    // List all objects in the themes/{category} folder (for HD images when theme is selected)
    const themesPrefix = `themes/${category}/`;
    const themesResponse = await s3.listObjectsV2({
      Bucket: BUCKET_NAME,
      Prefix: themesPrefix,
      Delimiter: '/'
    }).promise();

    // Create sets for quick lookup
    const thumbnailFiles = new Set(
      thumbnailsResponse.Contents?.map(obj => obj.Key?.replace(thumbnailsPrefix, '')) || []
    );
    const themeFiles = new Set(
      themesResponse.Contents?.map(obj => obj.Key?.replace(themesPrefix, '')) || []
    );

    // Generate CloudFront URLs
    const cloudfrontUrl = `https://dfdyd2eaclmeb.cloudfront.net`;

    // Build theme list - use thumbnails as the primary source for UI
    const themes: ThemeInfo[] = [];
    
    for (const thumbnailFile of thumbnailFiles) {
      if (thumbnailFile) {
        const filename = thumbnailFile;
        const name = filename.replace(/\.[^/.]+$/, ''); // Remove extension
        const displayName = name.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()); // Convert to title case
        
        const hasHdVersion = themeFiles.has(filename);
        
        const themeInfo: ThemeInfo = {
          name,
          displayName,
          category,
          filename,
          hasThumbnail: true, // We know it has thumbnail since it's in thumbnails folder
          thumbnailUrl: `${cloudfrontUrl}/thumbnails/${category}/${encodeURIComponent(filename)}`,
          hdUrl: hasHdVersion ? `${cloudfrontUrl}/themes/${category}/${encodeURIComponent(filename)}` : undefined
        };
        
        themes.push(themeInfo);
      }
    }

    console.log(`Found ${themes.length} themes for category ${category}`);

    const headers: { [key: string]: string } = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Cache-Control': 'public, max-age=86400' // Cache for 24 hours
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        category,
        themes,
        total: themes.length,
        cloudfrontUrl
      })
    };

  } catch (error) {
    console.error('Error in theme discovery:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, OPTIONS'
      },
      body: JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    };
  }
}; 