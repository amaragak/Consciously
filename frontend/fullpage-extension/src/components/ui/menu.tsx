import React, { useEffect, useRef } from 'react'

interface MenuProps {
  isOpen: boolean
  onClose: () => void
  children?: React.ReactNode
  header?: React.ReactNode
  content?: React.ReactNode
  className?: string
  position?: 'top-left' | 'bottom-left' | 'top-right' | 'bottom-right'
}

export function Menu({ 
  isOpen, 
  onClose, 
  children, 
  header, 
  content, 
  className = "",
  position = "top-left"
}: MenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const mouseDownTargetRef = useRef<EventTarget | null>(null)

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      // Store the target where mouse down occurred
      mouseDownTargetRef.current = event.target
    }

    function handleMouseUp(event: MouseEvent) {
      // Only close if mouse down and mouse up both happened outside the menu
      if (
        mouseDownTargetRef.current && 
        menuRef.current && 
        !menuRef.current.contains(mouseDownTargetRef.current as Node) &&
        !menuRef.current.contains(event.target as Node)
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
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Position classes
  const positionClasses = {
    'top-left': 'fixed top-20 left-6',
    'bottom-left': 'fixed bottom-20 left-6',
    'top-right': 'fixed top-20 right-6',
    'bottom-right': 'fixed bottom-20 right-6'
  }

  return (
    <div ref={menuRef} className={`${positionClasses[position]} z-50 ${className}`}>
      <div className="max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden" style={{ height: '400px' }}>
        {/* Sticky Header */}
        {header && (
          <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-200 p-4">
            {header}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="p-4 overflow-y-auto overflow-x-hidden" style={{ 
          height: header ? 'calc(400px - 140px)' : 'calc(400px - 32px)',
          scrollbarWidth: 'thin',
          scrollbarColor: '#d1d5db #f3f4f6'
        }}>
          {content || children}
        </div>
      </div>
    </div>
  )
} 