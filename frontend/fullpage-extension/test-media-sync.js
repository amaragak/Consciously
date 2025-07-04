// Test script to call the media sync API and demonstrate video URL generation
// Run this in the browser console or as a Node.js script

const API_BASE_URL = 'https://your-api-gateway-url.execute-api.eu-west-1.amazonaws.com/dev';
const MEDIA_BASE_URL = 'https://dfdyd2eaclmeb.cloudfront.net';

// Function to generate video URL from break title (same as frontend)
function generateVideoUrl(breakTitle) {
  const encodedTitle = encodeURIComponent(breakTitle);
  return `${MEDIA_BASE_URL}/video/${encodedTitle}.mp4`;
}

// Test the URL generation pattern
function testUrlGeneration() {
  console.log('=== Testing Video URL Generation ===');
  
  const testBreaks = [
    'Neck Tension Reset',
    'Mindful Breathing',
    'Quick Stretch',
    'Eye Rest',
    'Desk Yoga'
  ];
  
  testBreaks.forEach(breakTitle => {
    const videoUrl = generateVideoUrl(breakTitle);
    console.log(`Break: "${breakTitle}"`);
    console.log(`Video URL: ${videoUrl}`);
    console.log('---');
  });
}

async function testMediaSync() {
  try {
    console.log('Testing media sync...');
    
    // First, test URL generation
    testUrlGeneration();
    
    // First, get the current breaks to see what we have
    const breaksResponse = await fetch(`${API_BASE_URL}/breaks`);
    const breaksData = await breaksResponse.json();
    console.log('Current breaks:', breaksData);
    
    // Call the media sync endpoint
    const syncResponse = await fetch(`${API_BASE_URL}/media-sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // You'll need to add your JWT token here
        // 'Authorization': 'Bearer YOUR_JWT_TOKEN'
      }
    });
    
    const syncResult = await syncResponse.json();
    console.log('Media sync result:', syncResult);
    
    // Get the breaks again to see if they were updated
    const updatedBreaksResponse = await fetch(`${API_BASE_URL}/breaks`);
    const updatedBreaksData = await updatedBreaksResponse.json();
    console.log('Updated breaks:', updatedBreaksData);
    
    // Test specific break mapping
    console.log('\n=== Testing Specific Break Mapping ===');
    const neckTensionBreak = updatedBreaksData.find(b => b.title === 'Neck Tension Reset');
    if (neckTensionBreak) {
      console.log('Found "Neck Tension Reset" break:', neckTensionBreak);
      console.log('Expected video URL:', generateVideoUrl('Neck Tension Reset'));
      console.log('Actual video URL from backend:', neckTensionBreak.video_url || neckTensionBreak.videourl);
    }
    
  } catch (error) {
    console.error('Error testing media sync:', error);
  }
}

// Run the test
testMediaSync(); 