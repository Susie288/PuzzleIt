"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useState, useEffect, use, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePuzzles, type Puzzle } from "@/lib/puzzle-context"
import {
  ArrowLeft,
  Link as LinkIcon,
  Copy,
  Check,
  Share2,
  Mail,
  MessageCircle,
  Lock,
  Globe,
  Clock,
  Trophy,
  Play,
  Download,
  ImageIcon,
  Loader2,
  X,
} from "lucide-react"

// ── Sunrise Coral palette constants ───────────────────────────────────────
const coralGradient = "linear-gradient(to right, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 15px rgba(255, 82, 82, 0.25)"

// ── Download state type ────────────────────────────────────────────────────
// "idle"        — default, no action taken
// "picking"     — format picker popover is open (JPG / PNG choice)
// "downloading" — fetch + canvas export running
// "done"        — download triggered, show brief checkmark
type DownloadState = "idle" | "picking" | "downloading" | "done"

// ── downloadImage ──────────────────────────────────────────────────────────
// Fetches the image, draws it to an off-screen canvas, then exports it as a
// Blob and triggers a browser file-save dialog.
//
// Why canvas? Native <a download> only works for same-origin URLs.
// CDN/Unsplash images are cross-origin so we redraw them to a canvas first.
//
// @param imageUrl  — source URL of the puzzle image
// @param filename  — desired filename without extension
// @param format    — "image/jpeg" or "image/png"
async function downloadImage(
  imageUrl: string,
  filename: string,
  format: "image/jpeg" | "image/png"
): Promise<void> {
  // 1. Fetch image as Blob to bypass CORS restrictions
  const response  = await fetch(imageUrl)
  const blob      = await response.blob()
  const objectUrl = URL.createObjectURL(blob)

  // 2. Draw the Blob onto an off-screen canvas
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

  // 3. Export canvas as Blob in the chosen format
  //    JPEG quality = 0.95 — good balance of file size vs fidelity
  const exportedBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
      format,
      format === "image/jpeg" ? 0.95 : undefined
    )
  })

  // 4. Trigger browser download via a temporary <a> element
  const ext         = format === "image/jpeg" ? "jpg" : "png"
  const downloadUrl = URL.createObjectURL(exportedBlob)
  const anchor      = document.createElement("a")
  anchor.href       = downloadUrl
  anchor.download   = `${filename}.${ext}`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)

  // 5. Free memory — revoke both object URLs
  URL.revokeObjectURL(objectUrl)
  URL.revokeObjectURL(downloadUrl)
}

export default function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams              = use(params)
  const router                      = useRouter()
  const { puzzles, updatePuzzle }   = usePuzzles()
  const [puzzle, setPuzzle]         = useState<Puzzle | null>(null)
  const [copied, setCopied]         = useState(false)
  const [shareLink, setShareLink]   = useState("")
  const [isPrivate, setIsPrivate]   = useState(true)

  // ── Download state ────────────────────────────────────────────────────────
  const [dlState, setDlState] = useState<DownloadState>("idle")

  // Find the puzzle by ID and generate its share link on mount
  useEffect(() => {
    const foundPuzzle = puzzles.find((p) => p.id === resolvedParams.id)
    if (foundPuzzle) {
      setPuzzle(foundPuzzle)
      const baseUrl = typeof window !== "undefined" ? window.location.origin : ""
      const link    = `${baseUrl}/shared/${foundPuzzle.id}`
      setShareLink(link)
      if (!foundPuzzle.shareLink) {
        updatePuzzle(foundPuzzle.id, { shareLink: link })
      }
    }
  }, [resolvedParams.id, puzzles, updatePuzzle])

  // Copy link to clipboard and show a brief "Copied!" confirmation
  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── handleDownload ────────────────────────────────────────────────────────
  // Runs when the user picks a format from the picker.
  // Transitions: picking → downloading → done → idle (after 2s)
  const handleDownload = useCallback(
    async (format: "image/jpeg" | "image/png") => {
      if (!puzzle) return
      setDlState("downloading")

      // Sanitise puzzle title for use as a filename
      const safeFilename = puzzle.title
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        || "puzzit-image"

      try {
        await downloadImage(puzzle.image, safeFilename, format)
        setDlState("done")
        setTimeout(() => setDlState("idle"), 2000)
      } catch (err) {
        console.error("Download failed:", err)
        setDlState("idle")
      }
    },
    [puzzle]
  )

  // Format seconds → "m:ss"
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  // ── Loading state ─────────────────────────────────────────────────────────
  if (!puzzle) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">

      {/* ── Back button ───────────────────────────────────────────────────── */}
      <div className="mb-8 flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.push("/dashboard")} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      {/* ── Puzzle preview card ───────────────────────────────────────────── */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg">

        {/* ── Hero image with title overlay ─────────────────────────────────
            Position relative so the download button can be absolutely placed
            in the bottom-right corner of the image.
        ──────────────────────────────────────────────────────────────────── */}
        <div className="relative aspect-[16/9]">
          <Image src={puzzle.image} alt={puzzle.title} fill className="object-cover" />

          {/* Dark gradient overlay for legible text */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Title + metadata — bottom-left */}
          <div className="absolute bottom-4 left-4 right-16">
            <h1 className="text-2xl font-semibold text-white">{puzzle.title}</h1>
            <div className="mt-2 flex items-center gap-4 text-white/80">
              <span className="capitalize">{puzzle.difficulty}</span>
              <span>{puzzle.pieces} pieces</span>
            </div>
          </div>

          {/* ── Download button — bottom-right of hero image ─────────────────
              Three visual states:
              • idle / picking → coral download icon button
              • downloading    → white spinner
              • done           → green checkmark

              The format picker popover appears above the button when open.
          ──────────────────────────────────────────────────────────────────── */}
          <div className="absolute bottom-4 right-4">

            {/* Spinner while download runs */}
            {dlState === "downloading" && (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              </div>
            )}

            {/* Green checkmark briefly after successful download */}
            {dlState === "done" && (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 shadow-lg">
                <Check className="h-5 w-5 text-white" />
              </div>
            )}

            {/* Idle or picker open — show coral download button */}
            {(dlState === "idle" || dlState === "picking") && (
              <div className="relative">

                {/* ── Format picker popover ──────────────────────────────────
                    Opens above the button when dlState === "picking".
                    Two options: JPG (smaller) and PNG (lossless).
                    Closes via the X button or after a format is selected.
                ──────────────────────────────────────────────────────────── */}
                {dlState === "picking" && (
                  <div className="absolute bottom-12 right-0 z-20 w-40 overflow-hidden rounded-xl border border-border bg-card shadow-xl">

                    {/* Picker header */}
                    <div className="flex items-center justify-between border-b border-border px-3 py-2">
                      <span className="text-xs font-medium text-foreground">
                        Choose format
                      </span>
                      <button
                        onClick={() => setDlState("idle")}
                        className="text-muted-foreground hover:text-foreground"
                        aria-label="Close"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>

                    {/* JPG — smaller file, good for sharing */}
                    <button
                      onClick={() => handleDownload("image/jpeg")}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent"
                    >
                      <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      <div>
                        <div className="font-medium text-foreground">JPG</div>
                        <div className="text-[10px] text-muted-foreground">
                          Smaller file
                        </div>
                      </div>
                    </button>

                    {/* PNG — lossless, best quality */}
                    <button
                      onClick={() => handleDownload("image/png")}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent"
                    >
                      <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      <div>
                        <div className="font-medium text-foreground">PNG</div>
                        <div className="text-[10px] text-muted-foreground">
                          Best quality
                        </div>
                      </div>
                    </button>
                  </div>
                )}

                {/* Download trigger button — Sunrise Coral gradient */}
                <button
                  onClick={() =>
                    setDlState(dlState === "picking" ? "idle" : "picking")
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-110"
                  style={{ background: coralGradient }}
                  aria-label="Download image"
                >
                  <Download className="h-5 w-5 text-white" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Best performance stats ─────────────────────────────────────────
            Only rendered when the user has completed the puzzle at least once.
        ──────────────────────────────────────────────────────────────────── */}
        {(puzzle.bestTime || puzzle.bestMoves) && (
          <div className="border-b border-border bg-accent/30 p-6">
            <h2 className="text-sm font-medium text-muted-foreground">Your Best Performance</h2>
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
                    <Trophy className="h-5 w-5 text-primary" />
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

        {/* ── Share options panel ───────────────────────────────────────────── */}
        <div className="space-y-6 p-6">

          <div>
            <h2 className="text-lg font-semibold text-foreground">Share This Puzzle</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Let friends and family enjoy this puzzle
            </p>
          </div>

          {/* Privacy toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-border bg-accent/30 p-4">
            <div className="flex items-center gap-3">
              {isPrivate
                ? <Lock  className="h-5 w-5 text-primary" />
                : <Globe className="h-5 w-5 text-primary" />}
              <div>
                <div className="font-medium text-foreground">
                  {isPrivate ? "Private Link" : "Public Link"}
                </div>
                <div className="text-sm text-muted-foreground">
                  {isPrivate
                    ? "Only people with the link can access"
                    : "Anyone can find and play this puzzle"}
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPrivate(!isPrivate)}
              className="rounded-full"
            >
              {isPrivate ? "Make Public" : "Make Private"}
            </Button>
          </div>

          {/* Share link + Copy button */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Share Link</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={shareLink}
                  readOnly
                  className="rounded-xl border-border bg-input pl-11 pr-4"
                />
              </div>
              <Button
                onClick={handleCopyLink}
                className="rounded-xl px-4 text-white border-0"
                style={{ background: coralGradient, boxShadow: coralShadow }}
              >
                {copied ? (
                  <><Check className="mr-2 h-4 w-4" />Copied!</>
                ) : (
                  <><Copy className="mr-2 h-4 w-4" />Copy</>
                )}
              </Button>
            </div>
          </div>

          {/* Quick Share buttons */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Quick Share</label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-6"
                onClick={() =>
                  window.open(
                    `mailto:?subject=Check out this puzzle: ${puzzle.title}&body=I created a puzzle for you! Play it here: ${shareLink}`,
                    "_blank"
                  )
                }
              >
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-sm">Email</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-6"
                onClick={() =>
                  window.open(
                    `https://wa.me/?text=Check out this puzzle I made: ${puzzle.title} ${shareLink}`,
                    "_blank"
                  )
                }
              >
                <MessageCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm">WhatsApp</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-6"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: puzzle.title,
                      text: "Check out this puzzle I made!",
                      url: shareLink,
                    })
                  }
                }}
              >
                <Share2 className="h-5 w-5 text-blue-500" />
                <span className="text-sm">More</span>
              </Button>
            </div>
          </div>

          {/* Bottom action buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => router.push(`/play/${puzzle.id}`)}
              className="flex-1 rounded-xl border-border py-6"
            >
              <Play className="mr-2 h-4 w-4" />
              Play Again
            </Button>
            <Button
              onClick={() => router.push("/create")}
              className="flex-1 rounded-xl py-6 text-white border-0"
              style={{ background: coralGradient, boxShadow: coralShadow }}
            >
              Create New Puzzle
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}