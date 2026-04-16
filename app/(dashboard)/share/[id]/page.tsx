"use client"

// ── Shared Puzzle Page ─────────────────────────────────────────────────────
// Route: app/(dashboard)/shared/[id]/page.tsx
//
// This page is what recipients see when they open a shared puzzle link.
// THE KEY FIX: instead of searching React context (which is empty for the
// recipient), we fetch the puzzle directly from Supabase by ID.
// This works for ANY user on ANY device instantly.

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { type Puzzle } from "@/lib/puzzle-context"
import { Play, ArrowLeft, Clock, Puzzle as PuzzleIcon } from "lucide-react"

// ── Sunrise Coral tokens ───────────────────────────────────────────────────
const coralGradient = "linear-gradient(135deg, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 15px rgba(255, 82, 82, 0.25)"

// ── Row → Puzzle mapper ────────────────────────────────────────────────────
function rowToPuzzle(row: Record<string, unknown>): Puzzle {
  return {
    id: row.id as string,
    title: row.title as string,
    image: row.image as string,
    createdAt: new Date(row.created_at as string),
    difficulty: row.difficulty as Puzzle["difficulty"],
    pieces: row.pieces as number,
    bestTime: row.best_time as number | undefined,
    bestMoves: row.best_moves as number | undefined,
    shareLink: row.share_link as string | undefined,
    shareCode: row.share_code as string | undefined,
    isPublic: false
  }
}

export default function SharedPuzzlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams          = use(params)
  const router                  = useRouter()
  const [puzzle, setPuzzle]     = useState<Puzzle | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // ── Fetch puzzle directly from Supabase ───────────────────────────────────
  // Uses the puzzle ID from the URL to query the DB directly.
  // The "Anyone can view shared puzzles" RLS policy allows this read
  // without the recipient needing to be logged in.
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

  // ── Loading skeleton ───────────────────────────────────────────────────────
  // Shown while the Supabase fetch is in progress.
  // A skeleton is better than a blank page — the user sees structure immediately.
  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 animate-pulse">
        <div className="h-8 w-24 rounded-lg bg-accent" />
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          {/* Hero image skeleton */}
          <div className="aspect-[16/9] bg-accent" />
          <div className="space-y-4 p-6">
            <div className="h-6 w-48 rounded bg-accent" />
            <div className="h-4 w-32 rounded bg-accent" />
            <div className="h-12 rounded-xl bg-accent" />
          </div>
        </div>
      </div>
    )
  }

  // ── Not found state ────────────────────────────────────────────────────────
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
          <Button
            className="rounded-full text-white"
            style={{ background: coralGradient, boxShadow: coralShadow }}
          >
            Go to Dashboard
          </Button>
        </Link>
      </div>
    )
  }

  // ── Puzzle found — render the shared view ─────────────────────────────────
  return (
    <div className="mx-auto max-w-2xl">

      {/* Back button */}
      <div className="mb-8 flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg">

        {/* ── Hero image ───────────────────────────────────────────────────── */}
        <div className="relative aspect-[16/9]">
          <Image
            src={puzzle.image}
            alt={puzzle.title}
            fill
            className="object-cover"
            priority // load immediately — this is the main content
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h1 className="text-2xl font-semibold text-white">{puzzle.title}</h1>
            <div className="mt-2 flex items-center gap-4 text-white/80 text-sm">
              <span className="capitalize">{puzzle.difficulty}</span>
              <span>·</span>
              <span>{puzzle.pieces} pieces</span>
            </div>
          </div>
        </div>

        {/* ── Stats (if the creator has played it) ──────────────────────────── */}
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

        {/* ── CTA ───────────────────────────────────────────────────────────── */}
        <div className="p-6 space-y-4">
          <p className="text-center text-muted-foreground">
            Can you solve it faster? Give it a try!
          </p>
          <Button
            onClick={() => router.push(`/play/${puzzle.id}`)}
            className="w-full rounded-xl py-6 text-white border-0"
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