"use client"

// ── Shared Puzzle Play Page ────────────────────────────────────────────────
// Route: app/(dashboard)/shared/[id]/play/page.tsx
//
// What makes this different from the owner play page (/play/[id]):
//   • Fetches puzzle from Supabase directly — works for any visitor, not just
//     the owner (context would be empty for guests).
//   • Does NOT call updatePuzzle() — guests can't write to the owner's record.
//   • Completion sends to /shared/[id]/results instead of /results.
//   • Header "Back" goes to /shared/[id] (the puzzle preview page).
//   • No thumbnail strip — guest has no puzzle library to browse.
//   • Shows a "Create your own" CTA instead of a share button.

import { useState, useEffect, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { type Puzzle } from "@/lib/puzzle-context"
import { DraggablePuzzle } from "@/components/draggable-puzzle"
import {
  Clock,
  RotateCcw,
  Lightbulb,
  Pause,
  Play,
  ArrowLeft,
  Eye,
  EyeOff,
  Puzzle as PuzzleIcon,
} from "lucide-react"

// ── Types ──────────────────────────────────────────────────────────────────
interface PuzzlePiece {
  id: number
  correctPosition: number
  currentPosition: number
}

// ── Supabase row → Puzzle ──────────────────────────────────────────────────
function rowToPuzzle(row: Record<string, unknown>): Puzzle {
  return {
    id:         String(row.id         ?? ""),
    title:      String(row.title      ?? "Untitled"),
    image:      String(row.image      ?? ""),
    createdAt:  new Date(row.created_at as string),
    difficulty: (row.difficulty as Puzzle["difficulty"]) ?? "easy",
    pieces:     Number(row.pieces     ?? 9),
    bestTime:   row.best_time  != null ? Number(row.best_time)  : undefined,
    bestMoves:  row.best_moves != null ? Number(row.best_moves) : undefined,
    shareLink:  row.share_link  != null ? String(row.share_link)  : undefined,
    shareCode:  row.share_code  != null ? String(row.share_code)  : undefined,
    isPublic:   Boolean(row.is_public ?? false),
  }
}

// ── Seeded RNG (same as owner play page for consistent shuffle) ────────────
function createSeededRandom(seed: string): () => number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return function () {
    hash = Math.imul(hash ^ (hash >>> 16), 2246822507)
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909)
    hash ^= hash >>> 16
    return (hash >>> 0) / 4294967296
  }
}

// ── Coral palette ──────────────────────────────────────────────────────────
const coralGradient = "linear-gradient(to right, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 15px rgba(255, 82, 82, 0.25)"

// ── Page ───────────────────────────────────────────────────────────────────
export default function SharedPlayPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)
  const router         = useRouter()

  // ── Puzzle state ───────────────────────────────────────────────────────
  const [puzzle,    setPuzzle]    = useState<Puzzle | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound,  setNotFound]  = useState(false)

  // ── Game state ─────────────────────────────────────────────────────────
  const [pieces,      setPieces]      = useState<PuzzlePiece[]>([])
  const [moves,       setMoves]       = useState(0)
  const [time,        setTime]        = useState(0)
  const [isPaused,    setIsPaused]    = useState(false)
  const [isComplete,  setIsComplete]  = useState(false)
  const [showHint,    setShowHint]    = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  // ── Fetch puzzle from Supabase ─────────────────────────────────────────
  useEffect(() => {
    async function fetchPuzzle() {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from("puzzles")
          .select("*")
          .eq("id", resolvedParams.id)
          .single()

        if (error || !data) {
          setNotFound(true)
          return
        }
        setPuzzle(rowToPuzzle(data))
      } finally {
        setIsLoading(false)
      }
    }
    fetchPuzzle()
  }, [resolvedParams.id])

  // ── Shuffle helpers ────────────────────────────────────────────────────
  const shufflePieces = useCallback(
    (pieceCount: number, seed?: string): PuzzlePiece[] => {
      const initial = Array.from({ length: pieceCount }, (_, i) => ({
        id: i,
        correctPosition: i,
        currentPosition: i,
      }))
      const rng       = seed ? createSeededRandom(seed) : Math.random
      const positions = initial.map((_, i) => i)
      for (let i = positions.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1))
        ;[positions[i], positions[j]] = [positions[j], positions[i]]
      }
      return initial.map((piece, i) => ({
        ...piece,
        currentPosition: positions[i],
      }))
    },
    []
  )

  const initializePuzzle = useCallback(
    (pieceCount: number, seed?: string) => {
      setPieces(shufflePieces(pieceCount, seed))
      setMoves(0)
      setTime(0)
      setIsComplete(false)
      setIsPaused(false)
    },
    [shufflePieces]
  )

  // Start game once puzzle is loaded
  useEffect(() => {
    if (puzzle) initializePuzzle(puzzle.pieces, puzzle.id)
  }, [puzzle, initializePuzzle])

  // ── Timer ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isComplete || isPaused || pieces.length === 0) return
    const t = setInterval(() => setTime((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [isComplete, isPaused, pieces.length])

  // ── Completion check ───────────────────────────────────────────────────
  // Guest results go to /shared/[id]/results — NOT /results — so the page
  // can show a guest-friendly summary with a "Create your own" CTA instead
  // of trying to read owner stats from context.
  useEffect(() => {
    if (
      pieces.length > 0 &&
      moves > 0 &&
      pieces.every((p) => p.currentPosition === p.correctPosition)
    ) {
      setIsComplete(true)
      const qs = new URLSearchParams({
        time:  time.toString(),
        moves: moves.toString(),
      })
      router.push(`/shared/${resolvedParams.id}/results?${qs.toString()}`)
    }
  }, [pieces, moves, time, resolvedParams.id, router])

  const handlePiecesChange = useCallback(
    (newPieces: PuzzlePiece[]) => setPieces(newPieces),
    []
  )
  const handleMove = useCallback(() => setMoves((m) => m + 1), [])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const r = s % 60
    return `${m.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`
  }

  // ── Loading skeleton ───────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  // ── Not found ──────────────────────────────────────────────────────────
  if (notFound || !puzzle) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent">
          <PuzzleIcon className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-foreground">
          Puzzle not found
        </h1>
        <p className="text-muted-foreground">
          This link may have expired or the puzzle was deleted.
        </p>
        <Button
          onClick={() => router.push("/create")}
          className="rounded-full text-white"
          style={{ background: coralGradient, boxShadow: coralShadow }}
        >
          Create Your Own
        </Button>
      </div>
    )
  }

  const gridSize = Math.sqrt(puzzle.pieces)

  return (
    <div className="mx-auto max-w-4xl pb-8">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="mb-6 flex items-center justify-between">

        {/* Back → shared preview page */}
        <Button
          variant="ghost"
          onClick={() => router.push(`/shared/${puzzle.id}`)}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back</span>
        </Button>

        <h1 className="font-serif text-xl font-semibold text-foreground md:text-2xl text-balance text-center">
          {puzzle.title}
        </h1>

        {/* Preview toggle only — no Share button for guests */}
        <Button
          variant="ghost"
          onClick={() => setShowPreview((v) => !v)}
          className="gap-2"
          size="sm"
        >
          {showPreview
            ? <EyeOff className="h-4 w-4" />
            : <Eye    className="h-4 w-4" />}
          <span className="hidden sm:inline">Preview</span>
        </Button>
      </div>

      {/* ── Difficulty + piece count banner ─────────────────────────────── */}
      <div className="mb-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <span className="rounded-full bg-accent px-3 py-1 capitalize font-medium text-foreground">
          {puzzle.difficulty}
        </span>
        <span>·</span>
        <span>{puzzle.pieces} pieces</span>

        {/* Creator best time — gives the guest a score to beat */}
        {puzzle.bestTime && (
          <>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Creator best: {formatTime(puzzle.bestTime)}
            </span>
          </>
        )}
      </div>

      {/* ── Stats bar ───────────────────────────────────────────────────── */}
      <div className="mb-6 flex items-center justify-center gap-4 sm:gap-6 rounded-2xl bg-card p-3 sm:p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          <span className="text-base sm:text-lg font-semibold text-foreground">
            {formatTime(time)}
          </span>
        </div>

        <div className="h-6 w-px bg-border" />

        <div className="text-center">
          <div className="text-base sm:text-lg font-semibold text-foreground">{moves}</div>
          <div className="text-xs text-muted-foreground">Moves</div>
        </div>

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Pause / Resume */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPaused((v) => !v)}
            className="h-8 w-8 p-0"
          >
            {isPaused
              ? <Play  className="h-4 w-4" fill="currentColor" />
              : <Pause className="h-4 w-4" />}
          </Button>

          {/* Reshuffle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => initializePuzzle(puzzle.pieces, puzzle.id + Date.now())}
            className="h-8 w-8 p-0"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>

          {/* Hint */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint((v) => !v)}
            className={`h-8 w-8 p-0 ${showHint ? "text-primary" : ""}`}
          >
            <Lightbulb className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* ── Game area ───────────────────────────────────────────────────── */}
      <div className="relative px-4">

        {/* Pause overlay */}
        {isPaused && !isComplete && (
          <div className="absolute inset-0 z-20 flex items-center justify-center rounded-3xl bg-background/80 backdrop-blur-sm">
            <div className="text-center">
              <Pause className="mx-auto h-12 w-12 text-primary" />
              <p className="mt-4 text-lg font-medium text-foreground">Game Paused</p>
              <Button
                onClick={() => setIsPaused(false)}
                className="mt-4 rounded-full text-white"
                style={{ background: coralGradient }}
              >
                <Play className="mr-2 h-4 w-4" fill="currentColor" />
                Resume
              </Button>
            </div>
          </div>
        )}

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

      {/* ── Guest CTA footer ────────────────────────────────────────────── */}
      <div className="mt-8 rounded-2xl border border-border bg-card p-5 text-center">
        <p className="text-sm text-muted-foreground">
          Enjoying this puzzle? Make one from your own photos!
        </p>
        <Button
          onClick={() => router.push("/create")}
          className="mt-3 rounded-full text-white"
          style={{ background: coralGradient, boxShadow: coralShadow }}
        >
          Create Your Own Puzzle
        </Button>
      </div>

    </div>
  )
}