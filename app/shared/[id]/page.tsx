"use client"

// Route: app/(dashboard)/shared/[id]/page.tsx

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { type Puzzle } from "@/lib/puzzle-context"
import { Play, ArrowLeft, Clock, Puzzle as PuzzleIcon, Lock } from "lucide-react"

const coralGradient = "linear-gradient(135deg, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 15px rgba(255, 82, 82, 0.25)"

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
    shareLink:    row.share_link    != null ? String(row.share_link)    : undefined,
    shareCode:    row.share_code    != null ? String(row.share_code)    : undefined,
    shareMessage: row.share_message != null ? String(row.share_message) : undefined,
    isPublic:     Boolean(row.is_public ?? false),
  }
}

// ── PuzzlePieceGrid ────────────────────────────────────────────────────────
// Slices the image into a grid of pieces. Each piece is slightly rotated,
// offset, and blurred — giving a scrambled-puzzle tease of the real image.
function PuzzlePieceGrid({
  image,
  pieces,
  title,
}: {
  image: string
  pieces: number
  title: string
}) {
  const gridSize = Math.round(Math.sqrt(pieces)) || 3
  const total    = gridSize * gridSize

  // Deterministic scramble offsets per piece index
  const getPieceStyle = (i: number): React.CSSProperties => {
    const s      = i * 7 + 3
    const rotate = ((s % 7) - 3) * 2             // –6° … +6°
    const tx     = ((s * 13) % 13) - 6           // –6px … +6px
    const ty     = ((s * 17) % 13) - 6
    const blur   = 4 + (s % 3) * 1.5              // 4 – 7 px
    return {
      transform: `translate(${tx}px, ${ty}px) rotate(${rotate}deg)`,
      filter:    `blur(${blur}px)`,
    }
  }

  return (
    <div className="relative w-full" style={{ aspectRatio: "1 / 1" }}>

      {/* Grid */}
      <div
        className="absolute inset-0 grid gap-1 p-1 bg-background"
        style={{
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gridTemplateRows:    `repeat(${gridSize}, 1fr)`,
        }}
      >
        {Array.from({ length: total }).map((_, i) => {
          const col = i % gridSize
          const row = Math.floor(i / gridSize)
          // Position background so this cell shows only its slice
          const bgX = gridSize === 1 ? 0 : (col / (gridSize - 1)) * 100
          const bgY = gridSize === 1 ? 0 : (row / (gridSize - 1)) * 100

          return (
            <div
              key={i}
              className="relative overflow-hidden rounded-md"
              style={getPieceStyle(i)}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="15vw"
                className="object-cover"
                style={{
                  objectPosition: `${bgX}% ${bgY}%`,
                  // Scale up so each piece only shows its own section
                  transform:      `scale(${gridSize})`,
                  transformOrigin:`${bgX}% ${bgY}%`,
                }}
              />
            </div>
          )
        })}
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/45 rounded-sm" />

      {/* Lock badge + hint */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full shadow-xl"
          style={{ background: coralGradient, boxShadow: coralShadow }}
        >
          <Lock className="h-7 w-7 text-white" />
        </div>
        <p className="text-sm font-semibold text-white/90 tracking-wide">
          Play to reveal
        </p>
      </div>

      {/* Title pinned bottom-left */}
      <div className="absolute bottom-4 left-4 right-4">
        <h1 className="text-2xl font-semibold text-white drop-shadow-lg">
          {title}
        </h1>
      </div>
    </div>
  )
}

export default function SharedPuzzlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams            = use(params)
  const router                    = useRouter()
  const [puzzle, setPuzzle]       = useState<Puzzle | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound]   = useState(false)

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
          console.error("SharedPage: puzzle not found", error)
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 animate-pulse">
        <div className="h-8 w-24 rounded-lg bg-accent" />
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          <div className="aspect-square bg-accent" />
          <div className="space-y-4 p-6">
            <div className="h-6 w-48 rounded bg-accent" />
            <div className="h-4 w-32 rounded bg-accent" />
            <div className="h-12 rounded-xl bg-accent" />
          </div>
        </div>
      </div>
    )
  }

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
        <Link href="/dashboard">
          <Button className="rounded-full text-white" style={{ background: coralGradient, boxShadow: coralShadow }}>
            Go to Dashboard
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">

      <div className="mb-8 flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.back()} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg">

        {/* ── Scrambled puzzle-piece hero ────────────────────────────────────
            Image is sliced into the actual puzzle grid, each piece slightly
            rotated, offset, and blurred. Lock badge sits centre.
        ──────────────────────────────────────────────────────────────────── */}
        <div className="overflow-hidden rounded-t-3xl">
          {puzzle.image ? (
            <PuzzlePieceGrid
              image={puzzle.image}
              pieces={puzzle.pieces || 9}
              title={puzzle.title}
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center bg-accent">
              <PuzzleIcon className="h-16 w-16 text-muted-foreground" />
            </div>
          )}
        </div>

        {/* Difficulty + piece count strip */}
        <div className="flex items-center gap-3 border-b border-border px-6 py-3 text-sm text-muted-foreground">
          <span className="capitalize font-medium text-foreground">{puzzle.difficulty}</span>
          <span>·</span>
          <span>{puzzle.pieces} pieces</span>
        </div>

        {/* Creator stats */}
        {(puzzle.bestTime || puzzle.bestMoves) && (
          <div className="border-b border-border bg-accent/30 p-6">
            <p className="text-sm font-medium text-muted-foreground">
              Creator's best performance
            </p>
            <div className="mt-4 flex items-center justify-center gap-8">
              {puzzle.bestTime && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    <span className="text-2xl font-bold text-foreground">
                      {formatTime(puzzle.bestTime)}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">Best Time</div>
                </div>
              )}
              {puzzle.bestMoves && (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <PuzzleIcon className="h-5 w-5 text-primary" />
                    <span className="text-2xl font-bold text-foreground">
                      {puzzle.bestMoves}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">Best Moves</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="p-6 space-y-4">

          {/* Creator's personal message — shown only if set */}
          {puzzle.shareMessage && (
            <div className="flex gap-3 rounded-2xl border border-border bg-accent/30 p-4">
              <div
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white text-xs font-bold"
                style={{ background: "linear-gradient(135deg, #FF5252, #FF8A65)" }}
              >
                ✉
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  Message from the creator
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {puzzle.shareMessage}
                </p>
              </div>
            </div>
          )}

          <p className="text-center text-muted-foreground">
            Can you beat the creator's time? Give it a try!
          </p>
          <Button
            onClick={() => router.push(`/shared/${puzzle.id}/play`)}
            className="w-full rounded-xl py-6 text-white border-0 text-base"
            style={{ background: coralGradient, boxShadow: coralShadow }}
          >
            <Play className="mr-2 h-5 w-5" fill="currentColor" />
            Play This Puzzle
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/create")}
            className="w-full rounded-xl py-6 border-border"
          >
            Create Your Own Puzzle
          </Button>
        </div>
      </div>
    </div>
  )
}