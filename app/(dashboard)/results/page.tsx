"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ShareModal } from "@/components/share-modal"      // ← ADD THIS IMPORT
import { usePuzzles, type Puzzle } from "@/lib/puzzle-context"
import { Share2, RotateCcw, Home, Trophy, Clock, MousePointer2 } from "lucide-react"

const coralGradient = "linear-gradient(to bottom right, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 20px rgba(255, 82, 82, 0.30)"

function ResultsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { puzzles } = usePuzzles()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)

  // ── ADD: share modal state ─────────────────────────────────────────────
  const [shareOpen, setShareOpen] = useState(false)

  const time     = parseInt(searchParams.get("time")     || "0")
  const moves    = parseInt(searchParams.get("moves")    || "0")
  const puzzleId =          searchParams.get("puzzleId") || ""

  useEffect(() => {
    const foundPuzzle = puzzles.find((p) => p.id === puzzleId)
    if (foundPuzzle) setPuzzle(foundPuzzle)
  }, [puzzleId, puzzles])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getStarRating = () => {
    if (!puzzle) return 1
    const optimalMoves = puzzle.pieces * 2
    if (moves <= optimalMoves)        return 3
    if (moves <= optimalMoves * 1.5)  return 2
    return 1
  }

  const calculateScore = () => {
    if (!puzzle) return 0
    const baseScore       = 1000
    const timePenalty     = time  * 2
    const movePenalty     = moves * 5
    const difficultyBonus = puzzle.difficulty === "hard"   ? 500
                          : puzzle.difficulty === "medium" ? 250 : 0
    return Math.max(0, baseScore - timePenalty - movePenalty + difficultyBonus + getStarRating() * 100)
  }

  const stars      = getStarRating()
  const totalScore = calculateScore()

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

      {/* Ambient background blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full blur-3xl animate-pulse"
          style={{ backgroundColor: "rgba(255, 138, 101, 0.10)", animationDelay: "0.5s" }}
        />
      </div>

      <div className="w-full max-w-md">
        <div className="rounded-3xl bg-card p-8 shadow-2xl text-center">

          {/* Trophy icon */}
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

          {/* Puzzle thumbnail */}
          <div className="mt-6 relative mx-auto w-32 h-32 overflow-hidden rounded-2xl shadow-lg">
            <Image src={puzzle.image} alt={puzzle.title} fill className="object-cover" />
          </div>
          <p className="mt-2 text-sm font-medium text-foreground">{puzzle.title}</p>

          {/* Star rating */}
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

          {/* Stats grid */}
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

          {/* Personal best badge */}
          {puzzle.bestTime && time <= puzzle.bestTime && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
              <span className="flex h-2 w-2 rounded-full bg-green-500" />
              New Personal Best!
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-8 flex flex-col gap-3">

            {/* CHANGED: was <Link href={`/share/${puzzle.id}`}> — now opens modal */}
            <Button
              onClick={() => setShareOpen(true)}
              className="w-full rounded-xl py-6 text-white border-0"
              style={{ background: coralGradient, boxShadow: coralShadow }}
            >
              <Share2 className="mr-2 h-4 w-4" />
              Share Puzzle
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push(`/play/${puzzle.id}`)}
              className="w-full rounded-xl border-border py-6"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Play Again
            </Button>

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

        {/* Personal best summary */}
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

      {/* Share Modal — placed at root level so it overlays everything */}
      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        puzzleId={puzzle.id}
        puzzleTitle={puzzle.title}
      />
    </div>
  )
}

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