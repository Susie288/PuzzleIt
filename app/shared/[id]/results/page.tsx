"use client"

// ── Shared Puzzle Results Page ─────────────────────────────────────────────
// Route: app/(dashboard)/shared/[id]/result/page.tsx
//
// Shown to guests after they complete a shared puzzle.
// Reads time + moves from query params (set by the play page on completion).
// Fetches the puzzle from Supabase to show the creator's best as a benchmark.
// No owner features — no updatePuzzle, no personal best tracking.

import { useState, useEffect, use, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { type Puzzle } from "@/lib/puzzle-context"
import {
  Trophy,
  Clock,
  MousePointer2,
  RotateCcw,
  Plus,
  Star,
  ArrowLeft,
  Zap,
  Download,
  Check,
  Loader2,
  ImageIcon,
  X,
} from "lucide-react"

// ── downloadImage ──────────────────────────────────────────────────────────
// Fetches the image, draws onto a canvas, then saves as JPG or PNG.
// Canvas is required because cross-origin <a download> is blocked by browsers.
async function downloadImage(
  imageUrl: string,
  filename: string,
  format: "image/jpeg" | "image/png"
): Promise<void> {
  const blob      = await fetch(imageUrl).then((r) => r.blob())
  const objectUrl = URL.createObjectURL(blob)

  const img = document.createElement("img")
  await new Promise<void>((resolve, reject) => {
    img.onload  = () => resolve()
    img.onerror = () => reject(new Error("Image load failed"))
    img.src = objectUrl
  })

  const canvas  = document.createElement("canvas")
  canvas.width  = img.naturalWidth  || img.width
  canvas.height = img.naturalHeight || img.height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context unavailable")
  ctx.drawImage(img, 0, 0)

  const exported = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      format,
      format === "image/jpeg" ? 0.95 : undefined
    )
  )

  const ext         = format === "image/jpeg" ? "jpg" : "png"
  const downloadUrl = URL.createObjectURL(exported)
  const a           = document.createElement("a")
  a.href     = downloadUrl
  a.download = `${filename}.${ext}`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)

  URL.revokeObjectURL(objectUrl)
  URL.revokeObjectURL(downloadUrl)
}

type DlState = "idle" | "picking" | "downloading" | "done"

const coralGradient = "linear-gradient(to bottom right, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 20px rgba(255, 82, 82, 0.30)"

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

// ── Inner component (needs useSearchParams + params) ──────────────────────
function SharedResultsContent({
  puzzleId,
}: {
  puzzleId: string
}) {
  const router       = useRouter()
  const searchParams = useSearchParams()

  const time  = parseInt(searchParams.get("time")  ?? "0", 10)
  const moves = parseInt(searchParams.get("moves") ?? "0", 10)

  const [puzzle,    setPuzzle]    = useState<Puzzle | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [dlState,   setDlState]   = useState<DlState>("idle")

  // Fetch puzzle for title, image, creator best stats
  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from("puzzles")
        .select("*")
        .eq("id", puzzleId)
        .single()
      if (data) setPuzzle(rowToPuzzle(data))
      setIsLoading(false)
    }
    fetch()
  }, [puzzleId])

  const handleDownload = async (format: "image/jpeg" | "image/png") => {
    if (!puzzle) return
    setDlState("downloading")
    const filename = puzzle.title
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "") || "puzzle-image"
    try {
      await downloadImage(puzzle.image, filename, format)
      setDlState("done")
      setTimeout(() => setDlState("idle"), 2000)
    } catch (err) {
      console.error("Download failed:", err)
      setDlState("idle")
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const r = s % 60
    return `${m.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`
  }

  // Star rating relative to creator's best (or move count if no best exists)
  const getStars = () => {
    if (!puzzle) return 1
    if (puzzle.bestTime) {
      if (time <= puzzle.bestTime)          return 3
      if (time <= puzzle.bestTime * 1.5)    return 2
      return 1
    }
    // Fallback: rate by moves vs piece count
    const opt = puzzle.pieces * 2
    if (moves <= opt)       return 3
    if (moves <= opt * 1.5) return 2
    return 1
  }

  // Did the guest beat the creator?
  const beatCreator =
    puzzle?.bestTime != null && time < puzzle.bestTime

  const stars = getStars()

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-8">

      {/* Ambient blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full blur-3xl animate-pulse"
          style={{ backgroundColor: "rgba(255,138,101,0.10)", animationDelay: "0.5s" }}
        />
      </div>

      <div className="w-full max-w-md">
        <div className="rounded-3xl bg-card p-8 shadow-2xl text-center">

          {/* Trophy */}
          <div
            className="mx-auto flex h-24 w-24 items-center justify-center rounded-full"
            style={{ background: coralGradient, boxShadow: coralShadow }}
          >
            <Trophy className="h-12 w-12 text-white" />
          </div>

          <h1 className="mt-6 font-serif text-3xl font-semibold text-foreground">
            Puzzle Complete!
          </h1>
          <p className="mt-2 text-muted-foreground">
            {puzzle ? `You solved "${puzzle.title}"` : "Great job!"}
          </p>

          {/* Thumbnail */}
          {puzzle && (
            <div className="mt-5 relative mx-auto w-28 h-28 overflow-hidden rounded-2xl shadow-lg">
              <Image
                src={puzzle.image}
                alt={puzzle.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {/* Stars */}
          <div className="mt-5 flex justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className="h-9 w-9 transition-transform hover:scale-110"
                fill={s <= stars ? "#FF5252" : "none"}
                stroke={s <= stars ? "#FF5252" : "currentColor"}
                strokeWidth={1.5}
              />
            ))}
          </div>

          {/* Beat creator badge */}
          {beatCreator && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-sm font-medium text-green-700">
              <Zap className="h-3.5 w-3.5 fill-green-500" />
              You beat the creator!
            </div>
          )}

          {/* Stats */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-accent/50 p-4">
              <Clock className="mx-auto h-5 w-5 text-primary" />
              <div className="mt-2 text-xl font-bold text-foreground">{formatTime(time)}</div>
              <div className="text-xs text-muted-foreground">Your Time</div>
            </div>
            <div className="rounded-2xl bg-accent/50 p-4">
              <MousePointer2 className="mx-auto h-5 w-5 text-primary" />
              <div className="mt-2 text-xl font-bold text-foreground">{moves}</div>
              <div className="text-xs text-muted-foreground">Moves</div>
            </div>
          </div>

          {/* Creator best benchmark */}
          {puzzle?.bestTime && (
            <div className="mt-4 rounded-xl bg-accent/30 px-4 py-3 text-sm text-muted-foreground">
              Creator's best:
              <span className="ml-1 font-semibold text-foreground">
                {formatTime(puzzle.bestTime)}
              </span>
              {puzzle.bestMoves && (
                <span className="ml-3">
                  in{" "}
                  <span className="font-semibold text-foreground">
                    {puzzle.bestMoves}
                  </span>{" "}
                  moves
                </span>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3">

            {/* Download image */}
            <div className="relative">
              {/* Format picker popover */}
              {dlState === "picking" && (
                <div className="absolute bottom-14 left-0 right-0 z-20 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                  <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                    <span className="text-xs font-medium text-foreground">Choose format</span>
                    <button
                      onClick={() => setDlState("idle")}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleDownload("image/jpeg")}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-accent"
                  >
                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium text-foreground">JPG</div>
                      <div className="text-xs text-muted-foreground">Smaller file size</div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleDownload("image/png")}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-accent"
                  >
                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium text-foreground">PNG</div>
                      <div className="text-xs text-muted-foreground">Best quality</div>
                    </div>
                  </button>
                </div>
              )}

              <Button
                variant="outline"
                disabled={dlState === "downloading"}
                onClick={() =>
                  dlState === "done"
                    ? setDlState("idle")
                    : setDlState(dlState === "picking" ? "idle" : "picking")
                }
                className="w-full rounded-xl border-border py-6"
              >
                {dlState === "downloading" && (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Downloading…</>
                )}
                {dlState === "done" && (
                  <><Check className="mr-2 h-4 w-4 text-green-500" />Downloaded!</>
                )}
                {(dlState === "idle" || dlState === "picking") && (
                  <><Download className="mr-2 h-4 w-4" />Download Image</>
                )}
              </Button>
            </div>

            {/* Play again */}
            <Button
              variant="outline"
              onClick={() => router.push(`/shared/${puzzleId}/play`)}
              className="w-full rounded-xl border-border py-6"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Play Again
            </Button>

            {/* Create your own — primary CTA for guests */}
            <Button
              onClick={() => router.push("/create")}
              className="w-full rounded-xl py-6 text-white border-0"
              style={{ background: coralGradient, boxShadow: coralShadow }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Your Own Puzzle
            </Button>

            {/* Back to puzzle preview */}
            <Button
              variant="ghost"
              onClick={() => router.push(`/shared/${puzzleId}`)}
              className="w-full rounded-xl py-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Puzzle
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Page wrapper ───────────────────────────────────────────────────────────
export default function SharedResultsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <SharedResultsContent puzzleId={resolvedParams.id} />
    </Suspense>
  )
}