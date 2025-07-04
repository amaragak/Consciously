# Media Integration Guide

## Overview

The frontend now supports dynamic audio and video URLs for breaks. When a break has `audio_url` or `video_url` fields populated, the media players will automatically use those URLs instead of the default fallback media.

## How It Works

### 1. **Break Data Structure**
Breaks now support these media fields:
```typescript
interface Break {
  // ... other fields
  audio_url?: string;  // CloudFront URL for audio file
  video_url?: string;  // CloudFront URL for video file
}
```

### 2. **Media Player Integration**
- **Audio Player**: Uses `breakItem.audio_url` if available, falls back to default audio
- **Video Player**: Uses `breakItem.video_url` if available, falls back to default video
- **Error Handling**: If the break-specific media fails to load, it falls back to default media

### 3. **Visual Indicators**
The break library shows media type indicators:
- 🔊 Volume icon for breaks with audio
- 🎥 Video icon for breaks with video

## Testing the Integration

### Step 1: Run Media Sync
First, sync your media files with the breaks:

```bash
# Call the media sync API (requires authentication)
curl -X POST https://your-api-gateway-url.execute-api.eu-west-1.amazonaws.com/dev/media-sync \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Step 2: Verify Break Data
Check that breaks now have media URLs:

```javascript
// In browser console
const response = await fetch('/breaks');
const breaks = await response.json();
console.log('Breaks with media:', breaks.filter(b => b.audio_url || b.video_url));
```

### Step 3: Test Media Players
1. Open the break library
2. Select a break that has media indicators (🔊 or 🎥)
3. Start the break
4. The audio/video player should use the break-specific media

## Example Usage

### Your Specific Case:
- **Video**: `https://dfdyd2eaclmeb.cloudfront.net/video/Neck%20Tension%20Reset.mp4`
- **Break**: "Neck Tension Reset"

After running media sync:
1. The "Neck Tension Reset" break will have `video_url` populated
2. When you select this break, the video player will use the CloudFront URL
3. The break card will show a 🎥 icon indicating it has video

### Frontend Code Flow:
```javascript
// 1. Break library fetches breaks with media URLs
const breaks = await BreaksService.getAllBreaks();

// 2. User selects a break
const selectedBreak = breaks.find(b => b.title === "Neck Tension Reset");

// 3. Video player uses the break's video URL
<video src={selectedBreak.video_url || fallbackUrl} />
```

## Debugging

### Console Logs
The integration includes debug logging:
- Break library logs raw break data
- Audio player logs the audio URL being used
- Video player logs the video URL being used

### Common Issues:
1. **No media URLs**: Run the media sync API first
2. **Authentication errors**: Ensure you have a valid JWT token
3. **Media not loading**: Check that the CloudFront URLs are accessible
4. **Field name mismatches**: The system handles both `audioUrl`/`videoUrl` and `audiourl`/`videourl`

## Fallback Behavior

If a break doesn't have media URLs or if the media fails to load:
- **Audio**: Falls back to `paradise.mp3`
- **Video**: Falls back to `rain.mp4`

This ensures the user experience is never broken, even if media files are missing.

## Next Steps

1. **Deploy the frontend** with these changes
2. **Run media sync** to populate break media URLs
3. **Test with your specific media files**
4. **Monitor console logs** to verify URLs are being used correctly

The integration is now complete and ready for testing! 🎬🎵 