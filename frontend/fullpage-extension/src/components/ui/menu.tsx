import React, { useEffect, useRef } from 'react'
import { useLightDarkMode } from '../../context/light-dark-context'

interface MenuProps {
  isOpen: boolean
  onClose: () => void
  title: React.ReactNode
  content: React.ReactNode
  className?: string
  position?: 'top-left' | 'bottom-left' | 'top-right' | 'bottom-right'
  buttonRef?: React.RefObject<HTMLElement>
  fixedHeight?: boolean
  fixedWidth?: boolean
  customWidth?: string
  headerControls?: React.ReactNode
}

export function Menu({ 
  isOpen, 
  onClose, 
  title,
  content, 
  className = "",
  position = "top-left",
  buttonRef,
  fixedHeight = false,
  fixedWidth = false,
  customWidth,
  headerControls
}: MenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const mouseDownTargetRef = useRef<EventTarget | null>(null)
  const { textColor, cardColor, borderColor, scrollBarColor } = useLightDarkMode()

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      // Store the target where mouse down occurred
      mouseDownTargetRef.current = event.target
    }

    function handleMouseUp(event: MouseEvent) {
      // Only close if mouse down and mouse up both happened outside the menu AND outside the button
      if (
        mouseDownTargetRef.current && 
        menuRef.current && 
        !menuRef.current.contains(mouseDownTargetRef.current as Node) &&
        !menuRef.current.contains(event.target as Node) &&
        !buttonRef?.current?.contains(mouseDownTargetRef.current as Node) &&
        !buttonRef?.current?.contains(event.target as Node)
      ) {
        onClose()
      }
      mouseDownTargetRef.current = null
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleMouseDown)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousedown", handleMouseDown)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isOpen, onClose, buttonRef])

  if (!isOpen) return null

  // Calculate position relative to button
  const getPositionStyle = () => {
    if (!buttonRef?.current) {
      // Fallback to fixed positioning if no button ref
      const positionClasses = {
        'top-left': { top: '5rem', left: '1.5rem' },
        'bottom-left': { bottom: '5rem', left: '1.5rem' },
        'top-right': { top: '5rem', right: '1.5rem' },
        'bottom-right': { bottom: '5rem', right: '1.5rem' }
      }
      return positionClasses[position]
    }

    const buttonRect = buttonRef.current.getBoundingClientRect()
    const menuWidth = fixedWidth ? 320 : 280 // Approximate menu width
    const menuHeight = fixedHeight ? 400 : 300 // Menu height
    const offset = 8 // Gap between button and menu

    switch (position) {
      case 'top-left':
        return {
          position: 'fixed' as const,
          top: buttonRect.bottom + offset,
          left: buttonRect.left
        }
      case 'bottom-left':
        return {
          position: 'fixed' as const,
          bottom: window.innerHeight - buttonRect.top + offset,
          left: buttonRect.left
        }
      case 'top-right':
        return {
          position: 'fixed' as const,
          top: buttonRect.bottom + offset,
          right: window.innerWidth - buttonRect.right
        }
      case 'bottom-right':
        return {
          position: 'fixed' as const,
          bottom: window.innerHeight - buttonRect.top + offset,
          right: window.innerWidth - buttonRect.right
        }
      default:
        return {
          position: 'fixed' as const,
          top: buttonRect.bottom + offset,
          left: buttonRect.left
        }
    }
  }

  return (
    <div ref={menuRef} className={`z-50 ${className}`} style={getPositionStyle()}>
      <div 
        className={`rounded-2xl p-4 shadow-2xl border backdrop-blur-md ${
          fixedWidth ? 'w-80' : 'max-w-md w-full'
        }`} 
        style={{
          backgroundColor: cardColor,
          borderColor: borderColor,
          ...(fixedHeight ? { height: '400px' } : {}),
          ...(customWidth ? { width: customWidth } : {})
        }}
      >
        {/* Title */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: textColor }}>{title}</h2>
          {headerControls && (
            <div className="flex items-center">
              {headerControls}
            </div>
          )}
        </div>
        
        {/* Content */}
        <div 
          className="overflow-y-auto overflow-x-hidden" 
          style={fixedHeight ? { 
            height: 'calc(400px - 60px)',
            scrollbarWidth: 'thin',
            scrollbarColor: scrollBarColor
          } : {
            scrollbarWidth: 'thin',
            scrollbarColor: scrollBarColor
          }}
        >
          {content}
        </div>
      </div>
    </div>
  )
} 