import React, { useEffect, useRef } from 'react'

interface MenuProps {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  className?: string
}

export function Menu({ isOpen, onClose, children, className = "" }: MenuProps) {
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

  return (
    <div ref={menuRef} className={className}>
      {children}
    </div>
  )
} 