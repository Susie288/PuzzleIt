"use client"

import { useState, useRef, useCallback, useEffect } from "react"

interface PuzzlePiece {
  id: number
  correctPosition: number
  currentPosition: number
}

interface DraggablePuzzleProps {
  image: string
  gridSize: number
  pieces: PuzzlePiece[]
  onPiecesChange: (pieces: PuzzlePiece[]) => void
  onMove: () => void
  disabled?: boolean
  showHint?: boolean
}

export function DraggablePuzzle({
  image,
  gridSize,
  pieces,
  onPiecesChange,
  onMove,
  disabled = false,
  showHint = false,
}: DraggablePuzzleProps) {
  const [draggedPiece, setDraggedPiece] = useState<number | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 })
  const [hoverPosition, setHoverPosition] = useState<number | null>(null)
  const [showInstructionHint, setShowInstructionHint] = useState(true)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const pieceRefs = useRef<Map<number, HTMLDivElement>>(new Map())

  // Hide instruction hint after first interaction
  useEffect(() => {
    if (hasInteracted) {
      const timer = setTimeout(() => {
        setShowInstructionHint(false)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [hasInteracted])

  const getPieceAtPosition = useCallback((position: number) => {
    return pieces.find((p) => p.currentPosition === position)
  }, [pieces])

  const getPositionFromCoords = useCallback((clientX: number, clientY: number): number | null => {
    if (!containerRef.current) return null
    
    const rect = containerRef.current.getBoundingClientRect()
    const padding = 8 // Account for container padding
    const gap = 6 // Account for grid gap
    
    const innerWidth = rect.width - (padding * 2)
    const innerHeight = rect.height - (padding * 2)
    
    const cellWidth = (innerWidth - (gap * (gridSize - 1))) / gridSize
    const cellHeight = (innerHeight - (gap * (gridSize - 1))) / gridSize
    
    const relX = clientX - rect.left - padding
    const relY = clientY - rect.top - padding
    
    if (relX < 0 || relY < 0 || relX > innerWidth || relY > innerHeight) {
      return null
    }
    
    const col = Math.floor(relX / (cellWidth + gap))
    const row = Math.floor(relY / (cellHeight + gap))
    
    if (col < 0 || col >= gridSize || row < 0 || row >= gridSize) {
      return null
    }
    
    return row * gridSize + col
  }, [gridSize])

  const handlePointerDown = useCallback((e: React.PointerEvent, pieceId: number) => {
    if (disabled) return
    
    e.preventDefault()
    e.stopPropagation()
    
    if (!hasInteracted) {
      setHasInteracted(true)
    }
    
    const pieceElement = pieceRefs.current.get(pieceId)
    if (!pieceElement) return
    
    const rect = pieceElement.getBoundingClientRect()
    
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
    
    setDragPosition({
      x: e.clientX,
      y: e.clientY,
    })
    
    setDraggedPiece(pieceId)
    
    // Capture pointer events
    pieceElement.setPointerCapture(e.pointerId)
  }, [disabled, hasInteracted])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (draggedPiece === null || disabled) return
    
    e.preventDefault()
    
    setDragPosition({
      x: e.clientX,
      y: e.clientY,
    })
    
    const targetPosition = getPositionFromCoords(e.clientX, e.clientY)
    setHoverPosition(targetPosition)
  }, [draggedPiece, disabled, getPositionFromCoords])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (draggedPiece === null || disabled) return
    
    e.preventDefault()
    
    const targetPosition = getPositionFromCoords(e.clientX, e.clientY)
    
    if (targetPosition !== null) {
      const draggedPieceData = pieces.find((p) => p.id === draggedPiece)
      const targetPieceData = getPieceAtPosition(targetPosition)
      
      if (draggedPieceData && targetPieceData && draggedPieceData.currentPosition !== targetPosition) {
        // Trigger animation
        setIsAnimating(true)
        
        // Haptic feedback on mobile
        if (navigator.vibrate) {
          navigator.vibrate(10)
        }
        
        // Swap pieces
        const newPieces = pieces.map((p) => {
          if (p.id === draggedPiece) {
            return { ...p, currentPosition: targetPosition }
          }
          if (p.id === targetPieceData.id) {
            return { ...p, currentPosition: draggedPieceData.currentPosition }
          }
          return p
        })
        
        onPiecesChange(newPieces)
        onMove()
        
        // Reset animation flag after transition
        setTimeout(() => setIsAnimating(false), 250)
      }
    }
    
    setDraggedPiece(null)
    setHoverPosition(null)
    
    // Release pointer capture
    const pieceElement = pieceRefs.current.get(draggedPiece)
    if (pieceElement) {
      pieceElement.releasePointerCapture(e.pointerId)
    }
  }, [draggedPiece, disabled, getPositionFromCoords, pieces, getPieceAtPosition, onPiecesChange, onMove])

  const getDraggedPieceStyle = useCallback(() => {
    if (draggedPiece === null || !containerRef.current) return {}
    
    const containerRect = containerRef.current.getBoundingClientRect()
    const padding = 8
    const gap = 4
    const innerWidth = containerRect.width - (padding * 2)
    const cellWidth = (innerWidth - (gap * (gridSize - 1))) / gridSize
    
    return {
      position: "fixed" as const,
      left: dragPosition.x - dragOffset.x,
      top: dragPosition.y - dragOffset.y,
      width: cellWidth,
      height: cellWidth,
      zIndex: 100,
      transform: "scale(1.08) rotate(2deg)",
      boxShadow: "0 25px 50px rgba(0, 0, 0, 0.25), 0 10px 20px rgba(0, 0, 0, 0.15)",
      pointerEvents: "none" as const,
      transition: "transform 0.1s ease-out, box-shadow 0.1s ease-out",
    }
  }, [draggedPiece, dragPosition, dragOffset, gridSize])

  const getStaticPieceStyle = useCallback((piece: PuzzlePiece) => {
    const isDragging = draggedPiece === piece.id
    const isHovered = hoverPosition === piece.currentPosition && draggedPiece !== null && draggedPiece !== piece.id
    
    return {
      opacity: isDragging ? 0 : 1,
      transform: isHovered ? "scale(0.92)" : "scale(1)",
      transition: isAnimating || isHovered 
        ? "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.15s ease, box-shadow 0.2s ease" 
        : "transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.15s ease",
      boxShadow: isHovered ? "0 8px 24px rgba(0, 0, 0, 0.15)" : "0 2px 8px rgba(0, 0, 0, 0.08)",
    }
  }, [draggedPiece, hoverPosition, isAnimating])

  return (
    <div className="relative pt-14">
      {/* Instruction Hint */}
      <div
        className={`absolute top-0 left-0 right-0 flex items-center justify-center transition-all duration-500 ${
          showInstructionHint && !hasInteracted 
            ? "opacity-100 translate-y-0" 
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="px-4 py-2 rounded-full bg-card/80 backdrop-blur-sm border border-border shadow-sm">
          <p className="text-sm text-muted-foreground text-center">
            Tap or click and drag puzzle plates to move them and drop them into position.
          </p>
        </div>
      </div>

      {/* Puzzle Container */}
      <div
        ref={containerRef}
        className="mx-auto aspect-square max-w-lg overflow-visible rounded-3xl bg-gradient-to-br from-card to-accent/30 p-2 shadow-xl touch-none ring-1 ring-border/50"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gap: "6px",
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {Array.from({ length: gridSize * gridSize }, (_, position) => {
          const piece = getPieceAtPosition(position)
          if (!piece) return null

          const isCorrect = piece.currentPosition === piece.correctPosition
          const col = piece.correctPosition % gridSize
          const row = Math.floor(piece.correctPosition / gridSize)
          const isHovered = hoverPosition === position && draggedPiece !== null && draggedPiece !== piece.id

          return (
            <div
              key={position}
              ref={(el) => {
                if (el) pieceRefs.current.set(piece.id, el)
              }}
              onPointerDown={(e) => handlePointerDown(e, piece.id)}
              className={`relative aspect-square overflow-hidden rounded-xl cursor-grab active:cursor-grabbing select-none border border-white/20 ${
                showHint && isCorrect ? "ring-2 ring-green-500 ring-offset-1" : ""
              } ${isHovered ? "ring-2 ring-primary ring-offset-2" : ""}`}
              style={{
                ...getStaticPieceStyle(piece),
                backgroundImage: `url(${image})`,
                backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                backgroundPosition: `${(col * 100) / (gridSize - 1 || 1)}% ${(row * 100) / (gridSize - 1 || 1)}%`,
              }}
            />
          )
        })}
      </div>

      {/* Dragged piece floating element */}
      {draggedPiece !== null && (() => {
        const piece = pieces.find((p) => p.id === draggedPiece)
        if (!piece) return null
        
        const col = piece.correctPosition % gridSize
        const row = Math.floor(piece.correctPosition / gridSize)
        
        return (
          <div
            className="rounded-xl overflow-hidden pointer-events-none border border-white/30"
            style={{
              ...getDraggedPieceStyle(),
              backgroundImage: `url(${image})`,
              backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
              backgroundPosition: `${(col * 100) / (gridSize - 1 || 1)}% ${(row * 100) / (gridSize - 1 || 1)}%`,
            }}
          />
        )
      })()}
    </div>
  )
}
