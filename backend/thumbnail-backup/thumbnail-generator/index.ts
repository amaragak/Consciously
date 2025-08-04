import { S3Handler } from 'aws-lambda';
import { S3 } from 'aws-sdk';
import sharp from 'sharp';

const s3 = new S3();

export const handler: S3Handler = async (event) => {
  console.log('Lambda function started');
  console.log('Event:', JSON.stringify(event, null, 2));
  
  try {
    for (const record of event.Records) {
      const bucket = record.s3.bucket.name;
      const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));

      console.log(`Processing: ${bucket}/${key}`);

      // Skip if it's already in the thumbnails folder
      if (key.startsWith('thumbnails/')) {
        console.log('Skipping thumbnail file');
        continue;
      }

      console.log('Downloading source image...');
      const sourceImage = await s3.getObject({ Bucket: bucket, Key: key }).promise();
      console.log('Source image downloaded, size:', (sourceImage.Body as Buffer)?.length);

      console.log('Processing with sharp...');
      const resizedImage = await sharp(sourceImage.Body as Buffer)
        .resize(300)
        .toBuffer();
      console.log('Image resized, new size:', resizedImage.length);

      const thumbnailKey = key.replace('themes/', 'thumbnails/');
      console.log('Uploading thumbnail to:', thumbnailKey);

      await s3.putObject({
        Bucket: bucket,
        Key: thumbnailKey,
        Body: resizedImage,
        ContentType: 'image/jpeg',
      }).promise();

      console.log(`✅ Resized and uploaded: ${thumbnailKey}`);
    }
  } catch (error) {
    console.error('Error in Lambda function:', error);
    throw error;
  }
}; 