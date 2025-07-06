import React, { useRef, useEffect } from 'react'
import { Play, Pause, Square } from 'lucide-react'

interface MinimizedVideoOverlayProps {
  selectedBreak: any
  isRunning: boolean
  mode: string
  minimizedVideoPosition: { x: number; y: number }
  setIsRunning: (val: boolean) => void
  handleMaximizeVideo: () => void
  handleMouseDown: (e: React.MouseEvent, type: 'audio' | 'video') => void
  playbackPosition: number
}

export default function MinimizedVideoOverlay({
  selectedBreak,
  isRunning,
  mode,
  minimizedVideoPosition,
  setIsRunning,
  handleMaximizeVideo,
  handleMouseDown,
  playbackPosition,
}: MinimizedVideoOverlayProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current && playbackPosition != null) {
      // Only set currentTime if the difference is significant (avoid UI loop)
      if (Math.abs(videoRef.current.currentTime - playbackPosition) > 1) {
        videoRef.current.currentTime = playbackPosition
      }
    }
  }, [playbackPosition, selectedBreak])

  // When the overlay is first shown, set currentTime
  useEffect(() => {
    if (videoRef.current && playbackPosition != null) {
      videoRef.current.currentTime = playbackPosition
    }
  }, [videoRef, selectedBreak])

  return (
    <div
      className="fixed z-50 cursor-move bg-white/90 rounded-xl shadow-lg select-none flex flex-col items-center"
      style={{ left: minimizedVideoPosition.x, top: minimizedVideoPosition.y, width: 220 }}
      onMouseDown={e => handleMouseDown(e, 'video')}
    >
      <div onMouseDown={e => e.stopPropagation()} className="w-full flex flex-col items-center p-2">
        <video
          ref={videoRef}
          src={selectedBreak.video_url}
          className="rounded-lg w-full h-[110px] bg-black mb-1"
          style={{ objectFit: 'cover' }}
          autoPlay
          muted={false}
          controls={false}
          playsInline
          loop
        />
        <div className="flex items-center w-full mt-1">
          <button onClick={isRunning ? () => setIsRunning(false) : () => setIsRunning(true)} className="bg-purple-100 hover:bg-purple-200 rounded-full p-2">
            {isRunning ? <Pause className="w-5 h-5 text-purple-700" /> : <Play className="w-5 h-5 text-purple-700" />}
          </button>
          <span className="font-medium text-gray-900 truncate mx-2 text-xs flex-1">{selectedBreak.title}</span>
          <button onClick={e => { e.stopPropagation(); handleMaximizeVideo(); }} className="ml-2 bg-gray-200 hover:bg-gray-300 rounded-full p-1" title="Restore">
            <Square className="w-4 h-4 text-gray-700" />
          </button>
        </div>
      </div>
    </div>
  )
} 