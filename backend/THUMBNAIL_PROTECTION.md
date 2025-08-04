# THUMBNAIL SYSTEM PROTECTION

## ⚠️ DO NOT MODIFY - AI PROTECTED FILES ⚠️

The following files and directories are **PROTECTED** and should **NEVER** be modified by AI:

### Thumbnail Generator System (PROTECTED - DO NOT MODIFY):
- `lambda/thumbnail-generator/` - ENTIRE DIRECTORY
- `lambda-layers/sharp-layer/` - ENTIRE DIRECTORY  
- `deploy-thumbnail-system.ps1` - DEPLOYMENT SCRIPT

### Thumbnail System (USES EXISTING INFRASTRUCTURE):
- Thumbnails are served directly from CloudFront distribution
- Uses existing media bucket and CloudFront setup
- No additional Lambda functions needed

### Why Protected:
- These files contain the working thumbnail generation system
- Sharp layer is compiled for specific Lambda runtime
- Any modifications could break the image processing pipeline
- Deployment script is tested and working

### If Changes Are Needed:
1. Create a backup of the current working system
2. Test all changes thoroughly in a separate environment
3. Only modify after extensive testing
4. Document all changes

### Current Working State:
- Thumbnail generator creates 300px thumbnails
- S3 trigger on `themes/` folder uploads
- Thumbnails saved to `thumbnails/` folder
- Sharp layer properly compiled for Lambda

**DO NOT TOUCH THESE FILES UNLESS ABSOLUTELY NECESSARY** 