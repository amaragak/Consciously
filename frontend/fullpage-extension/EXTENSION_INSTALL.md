# Consciously Extension Installation Guide

## Quick Install

1. **Build the extension:**
   ```bash
   npm install --legacy-peer-deps
   npm run build
   ```

2. **Load in Chrome:**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked" 
   - Select the `dist` folder from this project

3. **Use the extension:**
   - Click the Consciously icon in your browser toolbar
   - Click "Open Focus App" to start a focus session in a new tab

## Features Available

✅ **Focus Timer** - 25-minute Pomodoro sessions  
✅ **Break Timer** - 5-minute break sessions  
✅ **Task Management** - Create and track tasks  
✅ **Notes System** - Take notes during sessions  
✅ **Break Library** - Guided break activities  
✅ **Audio/Video Players** - Focus music and break content  
✅ **Soundscapes** - Rain, ocean, fireplace, forest sounds  
✅ **Site Blocker** - Block distracting websites  
✅ **Statistics** - Track focus patterns  
✅ **Theme Support** - Dark/light themes  

## Development

- **Development server:** `npm run dev`
- **Build for production:** `npm run build`
- **Extension files are in:** `dist/` folder after build

## Troubleshooting

- If you see import errors, try `npm install --legacy-peer-deps`
- Make sure you're loading the `dist` folder, not the root project folder
- If you get icon loading errors, run `npm run generate-icons` after building
- Reload the extension in Chrome after making changes
- ✅ **Issue Fixed**: PNG icons are now properly generated for Chrome compatibility

## Extension Structure

```
dist/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup UI  
├── popup.js              # Popup functionality
├── background.js         # Service worker
├── newtab.html          # Main app page
├── newtab-[hash].js     # Main app bundle
├── icons/               # Extension icons
└── assets/              # CSS and other assets
``` 