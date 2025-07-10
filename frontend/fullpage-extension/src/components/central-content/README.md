# Welcome Components

This directory contains the welcome screen components for the fullpage extension.

## Components

### `BigWelcome`
A component that displays an animated welcome with multiple stages:
- **Stage 1**: Welcome message fades in
- **Stage 2**: Welcome message shrinks and button appears
- **Stage 3**: Quote appears

**Props:**
- `onStartFocusMode: () => void` - Callback when user clicks "Start Focus Mode"

### `Home`
A simple fade-in welcome component with:
- Welcome message with user's name
- "Start Focus Mode" button

**Props:**
- `onStartFocusMode: () => void` - Callback when user clicks "Start Focus Mode"

## Usage

```typescript
import { BigWelcome, Home } from './welcome';

// Use BigWelcome for animated experience
<BigWelcome onStartFocusMode={handleStartFocusMode} />

// Use Home for simple welcome
<Home onStartFocusMode={handleStartFocusMode} />
```

## Features

- **User Name Display**: Automatically extracts user name from email or shows "there"
- **Responsive Design**: Works on different screen sizes
- **Smooth Animations**: CSS transitions for smooth user experience
- **Consistent Styling**: Matches the overall app design
- **TypeScript Support**: Fully typed with proper interfaces

## Integration

The components are used in `unified-layout.tsx` and controlled by the `shouldDoBigWelcome` flag:

```typescript
{shouldDoBigWelcome ? (
  <BigWelcome onStartFocusMode={handleStartFocusMode} />
) : (
  <Home onStartFocusMode={handleStartFocusMode} />
)}
``` 