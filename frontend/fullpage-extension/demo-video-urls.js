// Demonstration script for the new video URL generation system
// This shows how break titles are automatically mapped to video URLs

const MEDIA_BASE_URL = 'https://dfdyd2eaclmeb.cloudfront.net';

// Function to generate video URL from break title (same as frontend)
function generateVideoUrl(breakTitle) {
  const encodedTitle = encodeURIComponent(breakTitle);
  return `${MEDIA_BASE_URL}/video/${encodedTitle}.mp4`;
}

// Function to generate audio URL from break title
function generateAudioUrl(breakTitle) {
  const encodedTitle = encodeURIComponent(breakTitle);
  return `${MEDIA_BASE_URL}/audio/${encodedTitle}.mp3`;
}

// Test cases demonstrating the mapping
const testCases = [
  {
    breakTitle: 'Neck Tension Reset',
    expectedVideoUrl: 'https://dfdyd2eaclmeb.cloudfront.net/video/Neck%20Tension%20Reset.mp4',
    expectedAudioUrl: 'https://dfdyd2eaclmeb.cloudfront.net/audio/Neck%20Tension%20Reset.mp3'
  },
  {
    breakTitle: 'Mindful Breathing',
    expectedVideoUrl: 'https://dfdyd2eaclmeb.cloudfront.net/video/Mindful%20Breathing.mp4',
    expectedAudioUrl: 'https://dfdyd2eaclmeb.cloudfront.net/audio/Mindful%20Breathing.mp3'
  },
  {
    breakTitle: 'Quick Stretch',
    expectedVideoUrl: 'https://dfdyd2eaclmeb.cloudfront.net/video/Quick%20Stretch.mp4',
    expectedAudioUrl: 'https://dfdyd2eaclmeb.cloudfront.net/audio/Quick%20Stretch.mp3'
  },
  {
    breakTitle: 'Eye Rest',
    expectedVideoUrl: 'https://dfdyd2eaclmeb.cloudfront.net/video/Eye%20Rest.mp4',
    expectedAudioUrl: 'https://dfdyd2eaclmeb.cloudfront.net/audio/Eye%20Rest.mp3'
  },
  {
    breakTitle: 'Desk Yoga',
    expectedVideoUrl: 'https://dfdyd2eaclmeb.cloudfront.net/video/Desk%20Yoga.mp4',
    expectedAudioUrl: 'https://dfdyd2eaclmeb.cloudfront.net/audio/Desk%20Yoga.mp3'
  }
];

console.log('=== Video URL Generation Demo ===\n');

testCases.forEach((testCase, index) => {
  console.log(`Test Case ${index + 1}:`);
  console.log(`Break Title: "${testCase.breakTitle}"`);
  
  const generatedVideoUrl = generateVideoUrl(testCase.breakTitle);
  const generatedAudioUrl = generateAudioUrl(testCase.breakTitle);
  
  console.log(`Generated Video URL: ${generatedVideoUrl}`);
  console.log(`Expected Video URL:  ${testCase.expectedVideoUrl}`);
  console.log(`✅ Video URL Match: ${generatedVideoUrl === testCase.expectedVideoUrl ? 'YES' : 'NO'}`);
  
  console.log(`Generated Audio URL: ${generatedAudioUrl}`);
  console.log(`Expected Audio URL:  ${testCase.expectedAudioUrl}`);
  console.log(`✅ Audio URL Match: ${generatedAudioUrl === testCase.expectedAudioUrl ? 'YES' : 'NO'}`);
  
  console.log('---\n');
});

console.log('=== How It Works ===');
console.log('1. Break title is URL-encoded using encodeURIComponent()');
console.log('2. Encoded title is inserted into the URL pattern');
console.log('3. Pattern: https://dfdyd2eaclmeb.cloudfront.net/video/{encoded_title}.mp4');
console.log('4. Same pattern works for audio: /audio/{encoded_title}.mp3');
console.log('\n=== Benefits ===');
console.log('• Consistent URL generation across frontend and backend');
console.log('• Automatic handling of spaces and special characters');
console.log('• Easy to understand and maintain');
console.log('• Works with any break title'); 