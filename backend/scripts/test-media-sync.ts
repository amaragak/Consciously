import { handler } from '../lambda/media-sync/index';

async function testMediaSync() {
  console.log('Testing media sync...');
  
  const event = {
    httpMethod: 'POST',
    body: null,
    headers: {},
    pathParameters: null,
    queryStringParameters: null,
    requestContext: {} as any,
    resource: '',
    path: '',
    isBase64Encoded: false,
    stageVariables: null,
    multiValueHeaders: {},
    multiValueQueryStringParameters: null,
  };

  try {
    const result = await handler(event);
    console.log('Media sync result:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Error testing media sync:', error);
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  testMediaSync();
} 