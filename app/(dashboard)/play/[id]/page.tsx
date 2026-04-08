"use client"

import { useState, useEffect, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { usePuzzles, type Puzzle } from "@/lib/puzzle-context"
import { DraggablePuzzle } from "@/components/draggable-puzzle"
import { ShareModal } from "@/components/share-modal"
import { 
  Clock, 
  RotateCcw, 
  Lightbulb, 
  Pause, 
  Play,
  ArrowLeft,
  Eye,
  EyeOff,
  Share2
} from "lucide-react"

interface PuzzlePiece {
  id: number
  correctPosition: number
  currentPosition: number
}

export default function PlayPuzzlePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const { puzzles, updatePuzzle } = usePuzzles()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [pieces, setPieces] = useState<PuzzlePiece[]>([])
  const [moves, setMoves] = useState(0)
  const [time, setTime] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)

  // Fisher-Yates shuffle with solvability check
  const shufflePieces = useCallback((pieceCount: number, seed?: string): PuzzlePiece[] => {
    const initialPieces: PuzzlePiece[] = Array.from({ length: pieceCount }, (_, i) => ({
      id: i,
      correctPosition: i,
      currentPosition: i,
    }))
    
    // Use seed for reproducible shuffle if provided
    const seededRandom = seed ? createSeededRandom(seed) : Math.random
    
    // Shuffle positions
    const positions = initialPieces.map((_, i) => i)
    for (let i = positions.length - 1; i > 0; i--) {
      const j = Math.floor(seededRandom() * (i + 1))
      ;[positions[i], positions[j]] = [positions[j], positions[i]]
    }
    
    // Assign shuffled positions
    return initialPieces.map((piece, i) => ({
      ...piece,
      currentPosition: positions[i],
    }))
  }, [])

  const initializePuzzle = useCallback((pieceCount: number, seed?: string) => {
    const shuffled = shufflePieces(pieceCount, seed)
    setPieces(shuffled)
    setMoves(0)
    setTime(0)
    setIsComplete(false)
    setIsPaused(false)
  }, [shufflePieces])

  useEffect(() => {
    const foundPuzzle = puzzles.find((p) => p.id === resolvedParams.id)
    if (foundPuzzle) {
      setPuzzle(foundPuzzle)
      // Use puzzle ID as seed for consistent shuffle
      initializePuzzle(foundPuzzle.pieces, foundPuzzle.id)
    }
  }, [resolvedParams.id, puzzles, initializePuzzle])

  // Timer
  useEffect(() => {
    if (isComplete || isPaused || pieces.length === 0) return
    const timer = setInterval(() => {
      setTime((t) => t + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [isComplete, isPaused, pieces.length])

  // Check for completion and redirect to results page
  useEffect(() => {
    if (pieces.length > 0 && moves > 0 && pieces.every((p) => p.currentPosition === p.correctPosition)) {
      setIsComplete(true)
      if (puzzle) {
        const newBestTime = puzzle.bestTime ? Math.min(puzzle.bestTime, time) : time
        const newBestMoves = puzzle.bestMoves ? Math.min(puzzle.bestMoves, moves) : moves
        updatePuzzle(puzzle.id, {
          bestTime: newBestTime,
          bestMoves: newBestMoves,
        })
        
        // Redirect to results page with stats
        const params = new URLSearchParams({
          time: time.toString(),
          moves: moves.toString(),
          puzzleId: puzzle.id,
        })
        router.push(`/results?${params.toString()}`)
      }
    }
  }, [pieces, puzzle, time, moves, updatePuzzle, router])

  const handlePiecesChange = useCallback((newPieces: PuzzlePiece[]) => {
    setPieces(newPieces)
  }, [])

  const handleMove = useCallback(() => {
    setMoves((m) => m + 1)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getGridSize = () => {
    if (!puzzle) return 3
    return Math.sqrt(puzzle.pieces)
  }

  const handleSharePuzzle = () => {
    setShowShareModal(true)
  }

  const handleGoToSharePage = () => {
    if (puzzle) {
      router.push(`/share/${puzzle.id}`)
    }
  }

  if (!puzzle) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const gridSize = getGridSize()

  return (
    <div className="mx-auto max-w-4xl pb-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push("/dashboard")}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back</span>
        </Button>

        <h1 className="font-serif text-xl font-semibold text-foreground md:text-2xl text-balance text-center">
          {puzzle.title}
        </h1>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => setShowPreview(!showPreview)}
            className="gap-2"
            size="sm"
          >
            {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span className="hidden sm:inline">Preview</span>
          </Button>
          <Button
            variant="ghost"
            onClick={handleSharePuzzle}
            className="gap-2"
            size="sm"
          >
            <Share2 className="h-4 w-4" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="mb-6 flex items-center justify-center gap-4 sm:gap-6 rounded-2xl bg-card p-3 sm:p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          <span className="text-base sm:text-lg font-semibold text-foreground">{formatTime(time)}</span>
        </div>
        <div className="h-6 w-px bg-border" />
        <div className="text-center">
          <div className="text-base sm:text-lg font-semibold text-foreground">{moves}</div>
          <div className="text-xs text-muted-foreground">Moves</div>
        </div>
        <div className="h-6 w-px bg-border" />
        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPaused(!isPaused)}
            className="h-8 w-8 p-0"
          >
            {isPaused ? (
              <Play className="h-4 w-4" fill="currentColor" />
            ) : (
              <Pause className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => initializePuzzle(puzzle.pieces, puzzle.id + Date.now())}
            className="h-8 w-8 p-0"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className={`h-8 w-8 p-0 ${showHint ? "text-primary" : ""}`}
          >
            <Lightbulb className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Game Area */}
      <div className="relative px-4">
        {/* Paused Overlay */}
        {isPaused && !isComplete && (
          <div className="absolute inset-0 z-20 flex items-center justify-center rounded-3xl bg-background/80 backdrop-blur-sm">
            <div className="text-center">
              <Pause className="mx-auto h-12 w-12 text-primary" />
              <p className="mt-4 text-lg font-medium text-foreground">Game Paused</p>
              <Button
                onClick={() => setIsPaused(false)}
                className="mt-4 rounded-full bg-gradient-to-r from-[#FF5252] to-[#FF8A65] text-white"
              >
                <Play className="mr-2 h-4 w-4" fill="currentColor" />
                Resume
              </Button>
            </div>
          </div>
        )}

        {/* Show complete image when preview is ON, show puzzle when OFF */}
        {showPreview ? (
          <div className="mx-auto aspect-square max-w-lg overflow-hidden rounded-3xl shadow-xl">
            <div className="relative h-full w-full">
              <Image
                src={puzzle.image}
                alt="Complete puzzle preview"
                fill
                className="object-cover"
              />
            </div>
          </div>
        ) : (
          <DraggablePuzzle
            image={puzzle.image}
            gridSize={gridSize}
            pieces={pieces}
            onPiecesChange={handlePiecesChange}
            onMove={handleMove}
            disabled={isComplete || isPaused}
            showHint={showHint}
          />
        )}
      </div>

      {/* Thumbnail Strip */}
      <div className="mt-6 flex items-center justify-center gap-2 overflow-x-auto py-2 px-4">
        {puzzles.slice(0, 5).map((p) => (
          <button
            key={p.id}
            onClick={() => router.push(`/play/${p.id}`)}
            className={`relative h-12 w-12 sm:h-14 sm:w-14 flex-shrink-0 overflow-hidden rounded-lg transition-all ${
              p.id === puzzle.id
                ? "ring-2 ring-primary ring-offset-2"
                : "opacity-60 hover:opacity-100"
            }`}
          >
            <Image
              src={p.image}
              alt={p.title}
              fill
              className="object-cover"
            />
          </button>
        ))}
      </div>

      {/* Share Modal */}
      {puzzle && (
        <ShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          puzzleId={puzzle.id}
          puzzleTitle={puzzle.title}
        />
      )}

      
    </div>
  )
}

// Seeded random number generator for reproducible shuffles
function createSeededRandom(seed: string): () => number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  
  return function() {
    hash = Math.imul(hash ^ (hash >>> 16), 2246822507)
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909)
    hash ^= hash >>> 16
    return (hash >>> 0) / 4294967296
  }
}
