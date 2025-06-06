import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Play, Pause, Minimize2, X, Volume2 } from "lucide-react"

interface VideoPlayerProps {
  isOpen: boolean
  onClose: () => void
  breakTitle: string
  isMinimized: boolean
  onToggleMinimize: () => void
  onPlay: () => void
}

export default function VideoPlayer({
  isOpen,
  onClose,
  breakTitle,
  isMinimized,
  onToggleMinimize,
  onPlay,
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(50)
  const [position, setPosition] = useState({ x: 320, y: 24 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const dragRef = useRef<HTMLDivElement>(null)

  const handlePlay = () => {
    if (!isPlaying) {
      onPlay() // Start the timer
    }
    setIsPlaying(!isPlaying)
  }

  // Dragging functionality for minimized player
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMinimized) {
      setIsDragging(true)
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      })
    }
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging && isMinimized) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isDragging, dragStart])

  if (!isOpen) return null

  if (isMinimized) {
    return (
      <div
        ref={dragRef}
        className="fixed z-50 cursor-move"
        style={{ left: position.x, top: position.y }}
        onMouseDown={handleMouseDown}
      >
        <div className="bg-slate-800/90 backdrop-blur-xl rounded-xl p-4 border border-slate-700/50 shadow-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={handlePlay}
              className="bg-white/20 hover:bg-white/30 text-white rounded-full w-10 h-10 flex items-center justify-center"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            <div className="text-white text-sm font-medium">{breakTitle} Video</div>
            <button onClick={onToggleMinimize} className="text-white/70 hover:text-white p-1">
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-800/95 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/50 shadow-2xl w-[600px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-white">Video Guide</h3>
          <div className="flex gap-2">
            <button onClick={onToggleMinimize} className="text-white/70 hover:text-white p-1">
              <Minimize2 className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="text-white/70 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="text-center mb-6">
          <h4 className="text-lg font-medium text-white mb-2">{breakTitle}</h4>
          <p className="text-slate-300">Follow along with the guided video</p>
        </div>

        {/* Video Placeholder */}
        <div className="bg-slate-700 rounded-lg aspect-video mb-6 flex items-center justify-center relative">
          <div className="text-slate-400 text-center">
            <div className="text-4xl mb-2">🎥</div>
            <div>Video content will play here</div>
          </div>

          <button
            onClick={handlePlay}
            className="absolute inset-0 bg-black/20 hover:bg-black/30 flex items-center justify-center transition-all duration-200"
          >
            {isPlaying ? <Pause className="w-16 h-16 text-white" /> : <Play className="w-16 h-16 text-white" />}
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-white" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="flex-1 h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex justify-between text-sm text-slate-300 mb-1">
              <span>0:00</span>
              <span>5:00</span>
            </div>
            <div className="w-full bg-slate-600 rounded-full h-1">
              <div className="bg-white h-1 rounded-full w-1/3"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
