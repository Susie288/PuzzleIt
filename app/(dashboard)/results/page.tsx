"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { usePuzzles, type Puzzle } from "@/lib/puzzle-context"
import { Share2, RotateCcw, Home, Trophy, Clock, MousePointer2 } from "lucide-react"

// ── Sunrise Coral palette constants ───────────────────────────────────────
// Defined once so every gradient and shadow stays in sync.
// Replaces all oklch(0.75_0.15_350) / oklch(0.65_0.2_10) pink values.
const coralGradient = "linear-gradient(to bottom right, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 20px rgba(255, 82, 82, 0.30)"

function ResultsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { puzzles } = usePuzzles()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)

  const time     = parseInt(searchParams.get("time")     || "0")
  const moves    = parseInt(searchParams.get("moves")    || "0")
  const puzzleId =          searchParams.get("puzzleId") || ""

  // Find the completed puzzle from context by ID
  useEffect(() => {
    const foundPuzzle = puzzles.find((p) => p.id === puzzleId)
    if (foundPuzzle) setPuzzle(foundPuzzle)
  }, [puzzleId, puzzles])

  // Format seconds → "mm:ss"
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  // Star rating: 3 stars for optimal, 2 for decent, 1 for over budget
  const getStarRating = () => {
    if (!puzzle) return 1
    const optimalMoves = puzzle.pieces * 2
    if (moves <= optimalMoves)        return 3
    if (moves <= optimalMoves * 1.5)  return 2
    return 1
  }

  // Score formula: base - time penalty - move penalty + difficulty bonus + star bonus
  const calculateScore = () => {
    if (!puzzle) return 0
    const baseScore        = 1000
    const timePenalty      = time  * 2
    const movePenalty      = moves * 5
    const difficultyBonus  = puzzle.difficulty === "hard"   ? 500
                           : puzzle.difficulty === "medium" ? 250 : 0
    return Math.max(0, baseScore - timePenalty - movePenalty + difficultyBonus + getStarRating() * 100)
  }

  const stars      = getStarRating()
  const totalScore = calculateScore()

  // ── Loading state ─────────────────────────────────────────────────────────
  if (!puzzle) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 mx-auto animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">Loading results...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-8">

      {/* ── Ambient background blobs ────────────────────────────────────────
          FIX ×1: right blob used oklch(0.65_0.2_10) pink → #FF8A65 coral.
          Pulsing blobs add a soft celebration glow behind the results card.
      ──────────────────────────────────────────────────────────────────────── */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full blur-3xl animate-pulse"
          style={{ backgroundColor: "rgba(255, 138, 101, 0.10)", animationDelay: "0.5s" }}
        />
      </div>

      <div className="w-full max-w-md">

        {/* ── Results card ──────────────────────────────────────────────────── */}
        <div className="rounded-3xl bg-card p-8 shadow-2xl text-center">

          {/* ── Trophy icon ──────────────────────────────────────────────────
              FIX ×1: gradient circle — oklch(...) pink → Sunrise Coral.
              shadow-primary/30 resolves to coral automatically via globals.css.
          ──────────────────────────────────────────────────────────────────── */}
          <div
            className="mx-auto flex h-24 w-24 items-center justify-center rounded-full shadow-lg shadow-primary/30"
            style={{ background: coralGradient, boxShadow: coralShadow }}
          >
            <Trophy className="h-12 w-12 text-white" />
          </div>

          <h1 className="mt-6 font-serif text-3xl font-semibold text-foreground">
            Well Done!
          </h1>
          <p className="mt-2 text-muted-foreground">
            {"You've successfully completed the puzzle"}
          </p>

          {/* Thumbnail of the completed puzzle */}
          <div className="mt-6 relative mx-auto w-32 h-32 overflow-hidden rounded-2xl shadow-lg">
            <Image src={puzzle.image} alt={puzzle.title} fill className="object-cover" />
          </div>
          <p className="mt-2 text-sm font-medium text-foreground">{puzzle.title}</p>

          {/* ── Star rating ───────────────────────────────────────────────────
              Yellow filled stars for earned rating, muted for unearned.
              animationDelay staggers each star's entrance for a pop effect.
          ──────────────────────────────────────────────────────────────────── */}
          <div className="mt-6 flex justify-center gap-2">
            {[1, 2, 3].map((star) => (
              <svg
                key={star}
                className={`h-10 w-10 transition-all duration-500 ${
                  star <= stars
                    ? "fill-yellow-400 text-yellow-400 drop-shadow-lg"
                    : "fill-muted text-muted"
                }`}
                style={{ animationDelay: `${star * 0.2}s` }}
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>

          {/* ── Stats grid: Time / Moves / Score ─────────────────────────────
              bg-accent/50 and text-primary resolve to coral via globals.css.
          ──────────────────────────────────────────────────────────────────── */}
          <div className="mt-8 grid grid-cols-3 gap-4">
            <div className="rounded-2xl bg-accent/50 p-4">
              <Clock className="mx-auto h-5 w-5 text-primary" />
              <div className="mt-2 text-xl font-bold text-foreground">{formatTime(time)}</div>
              <div className="text-xs text-muted-foreground">Time</div>
            </div>
            <div className="rounded-2xl bg-accent/50 p-4">
              <MousePointer2 className="mx-auto h-5 w-5 text-primary" />
              <div className="mt-2 text-xl font-bold text-foreground">{moves}</div>
              <div className="text-xs text-muted-foreground">Moves</div>
            </div>
            <div className="rounded-2xl bg-accent/50 p-4">
              <Trophy className="mx-auto h-5 w-5 text-primary" />
              <div className="mt-2 text-xl font-bold text-foreground">{totalScore}</div>
              <div className="text-xs text-muted-foreground">Score</div>
            </div>
          </div>

          {/* Personal best badge — only shown when this run beats the record */}
          {puzzle.bestTime && time <= puzzle.bestTime && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
              <span className="flex h-2 w-2 rounded-full bg-green-500" />
              New Personal Best!
            </div>
          )}

          {/* ── Action buttons ────────────────────────────────────────────────
              FIX ×1: "Share Puzzle" button — oklch(...) pink → Sunrise Coral.
              "Play Again" and "Back to Dashboard" use neutral variants — unchanged.
          ──────────────────────────────────────────────────────────────────── */}
          <div className="mt-8 flex flex-col gap-3">

            {/* Share Puzzle — Sunrise Coral gradient */}
            <Link href={`/share/${puzzle.id}`} className="w-full">
              <Button
                className="w-full rounded-xl py-6 text-white border-0"
                style={{ background: coralGradient, boxShadow: coralShadow }}
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share Puzzle
              </Button>
            </Link>

            {/* Play Again — neutral outline */}
            <Button
              variant="outline"
              onClick={() => router.push(`/play/${puzzle.id}`)}
              className="w-full rounded-xl border-border py-6"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Play Again
            </Button>

            {/* Back to Dashboard — ghost, lowest visual weight */}
            <Button
              variant="ghost"
              onClick={() => router.push("/dashboard")}
              className="w-full rounded-xl py-6"
            >
              <Home className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </div>
        </div>

        {/* ── Personal best summary ─────────────────────────────────────────
            Shows all-time best time and moves below the main card.
            Only rendered if at least one best stat exists.
        ──────────────────────────────────────────────────────────────────── */}
        {(puzzle.bestTime || puzzle.bestMoves) && (
          <div className="mt-6 rounded-2xl bg-card/50 p-4 text-center">
            <p className="text-sm text-muted-foreground">Your Best Performance</p>
            <div className="mt-2 flex justify-center gap-6 text-sm">
              {puzzle.bestTime && (
                <span className="text-foreground">
                  <span className="font-semibold">{formatTime(puzzle.bestTime)}</span> best time
                </span>
              )}
              {puzzle.bestMoves && (
                <span className="text-foreground">
                  <span className="font-semibold">{puzzle.bestMoves}</span> best moves
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Page wrapper ───────────────────────────────────────────────────────────
// Suspense boundary required because ResultsContent uses useSearchParams(),
// which needs client-side hydration before it can read URL query params.
export default function ResultsPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    }>
      <ResultsContent />
    </Suspense>
  )
}