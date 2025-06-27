# Conciously Browser Extension

A productivity browser extension built with React, TypeScript, Vite, and Tailwind CSS. Features focus timers, ambient sounds, break activities, tab management, and site blocking.

## Features

### 🎯 Focus Timer
- Customizable focus sessions (default: 25 minutes)
- Visual circular progress indicator
- Play/pause/reset controls

### 🎵 Ambient Sounds
- Multiple sound categories (Rain, Forest, Ocean, Coffee Shop)
- Multiple variants per category
- Individual volume controls
- Mix multiple sounds

### 🧘 Break Activities
- Curated break activities categorized by:
  - Mindful (breathing, meditation)
  - Creative (visualization, brainstorming)
  - Reset (eye rest, hydration)
  - Movement (stretches, yoga)
- Audio and video player integration

### 📑 Tab Management
- Stash tabs to reduce clutter
- Restore individual tabs
- Passive stashing mode

### 🚫 Site Blocking
- Block distracting website groups
- Allow-only mode for focused work
- Temporary overrides (5 minutes)
- Custom site groups

### 🔐 Authentication
- Email-based sign in/sign up
- AWS Cognito integration (when configured)
- Dev bypass mode for testing

## Setup

### Prerequisites
- Node.js 18+ and npm
- Chrome browser for testing

### Installation

1. **Clone and setup dependencies:**
   ```bash
   npm run setup
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Build extension:**
   ```bash
   npm run build
   ```

### Loading the Extension

1. **Build the extension:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Load in Chrome:**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `frontend/dist` folder

3. **Test the extension:**
   - Click the extension icon in the toolbar
   - Use the dev bypass (tiny button in top-right) to skip authentication
   - Explore all features!

## Development Mode

The extension runs in development mode by default with these features:
- Mock authentication (no real AWS backend needed)
- Dev bypass button for quick access
- All features work locally
- Data stored in browser local storage

## AWS Backend Setup

### When ready to connect to AWS:

1. **Deploy the backend:**
   ```bash
   npm run deploy-backend
   ```

2. **Configure environment:**
   - Copy `frontend/.env.example` to `frontend/.env`
   - Fill in AWS details from backend deployment

3. **Rebuild and reload extension**

## Project Structure

```
├── frontend/                 # Extension frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── services/         # API and auth services
│   │   ├── background.ts     # Extension background script
│   │   ├── content.ts        # Content script
│   │   └── main.tsx         # Entry point
│   ├── manifest.json        # Extension manifest
│   └── package.json
├── backend/                  # AWS CDK infrastructure
│   ├── lib/                 # CDK stacks
│   ├── lambda/              # Lambda functions
│   └── package.json
└── package.json            # Root package.json
```

## Key Features Implementation

### Timer System
- Uses React hooks for state management
- setInterval for countdown
- Chrome alarms API for background timing
- Visual progress with SVG circles

### Sound System
- Web Audio API for notification sounds
- Volume control per sound variant
- Multi-sound mixing capability

### Site Blocking
- Chrome declarativeNetRequest API
- Dynamic rule updates
- Temporary override system
- Content script injection for blocked pages

### Storage
- Chrome storage API for persistence
- Local storage for development mode
- Sync storage for cross-device settings

## Browser Permissions

The extension requires these permissions:
- `storage` - Save settings and data
- `tabs` - Tab management features
- `activeTab` - Current tab access
- `declarativeNetRequest` - Site blocking
- `background` - Background processing
- `alarms` - Timer notifications

## Contributing

1. Make changes in the appropriate folder (`frontend/` or `backend/`)
2. Test locally using development mode
3. Build and test the extension in Chrome
4. Submit pull request

## License

MIT License - see LICENSE file for details 