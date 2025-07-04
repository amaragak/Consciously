/**
 * Manual Media Sync Script
 * 
 * This script demonstrates how the media sync process works.
 * For your specific example:
 * - Video: "Neck Tension Reset.mp4" should match break "Neck Tension Reset"
 * - Audio: "paradise.mp3" should match break "paradise" (if exists)
 */

// Mock data for demonstration
const mockMediaFiles = [
  {
    key: 'video/Neck Tension Reset.mp4',
    url: 'https://dfdyd2eaclmeb.cloudfront.net/video/Neck%20Tension%20Reset.mp4',
    type: 'video' as const,
    fileName: 'Neck Tension Reset'
  },
  {
    key: 'audio/paradise.mp3',
    url: 'https://dfdyd2eaclmeb.cloudfront.net/audio/paradise.mp3',
    type: 'audio' as const,
    fileName: 'paradise'
  }
];

const mockBreaks = [
  {
    breakId: 'break_1',
    breakName: 'Neck Tension Reset',
    videourl: '',
    audiourl: ''
  },
  {
    breakId: 'break_2',
    breakName: 'Paradise Meditation',
    videourl: '',
    audiourl: ''
  }
];

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '') // Remove special characters
    .replace(/\s+/g, ' ') // Normalize spaces
    .replace(/\s/g, ''); // Remove all spaces for comparison
}

function testMediaMatching() {
  console.log('=== Media Sync Matching Test ===\n');
  
  for (const breakItem of mockBreaks) {
    console.log(`Testing break: "${breakItem.breakName}"`);
    console.log(`Normalized: "${normalizeTitle(breakItem.breakName)}"`);
    
    // Find matching video
    const matchingVideo = mockMediaFiles.find(media => 
      media.type === 'video' && 
      normalizeTitle(media.fileName) === normalizeTitle(breakItem.breakName)
    );
    
    if (matchingVideo) {
      console.log(`✅ Video match found: "${matchingVideo.fileName}" -> "${matchingVideo.url}"`);
    } else {
      console.log(`❌ No video match found`);
    }
    
    // Find matching audio
    const matchingAudio = mockMediaFiles.find(media => 
      media.type === 'audio' && 
      normalizeTitle(media.fileName) === normalizeTitle(breakItem.breakName)
    );
    
    if (matchingAudio) {
      console.log(`✅ Audio match found: "${matchingAudio.fileName}" -> "${matchingAudio.url}"`);
    } else {
      console.log(`❌ No audio match found`);
    }
    
    console.log('---\n');
  }
  
  console.log('=== Media Files Available ===');
  mockMediaFiles.forEach(media => {
    console.log(`${media.type}: "${media.fileName}" (normalized: "${normalizeTitle(media.fileName)}")`);
  });
}

// Run the test
testMediaMatching();

export { normalizeTitle, testMediaMatching }; 