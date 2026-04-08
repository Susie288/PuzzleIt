"use client"

// ── Gallery & Download Page ────────────────────────────────────────────────
// Route: app/(dashboard)/gallery/page.tsx
//
// Shows all puzzles the user has created as image cards.
// Each card has a Download button that opens a format picker (JPG / PNG).
// Downloads are handled entirely client-side via the HTML Canvas API —
// no server required. The image is fetched, drawn to a canvas, then
// exported as a Blob and triggered as a browser file download.
//
// Sunrise Coral palette is used consistently for all interactive elements.

import { useState, useRef, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { usePuzzles, type Puzzle } from "@/lib/puzzle-context"
import {
  Download,
  ImageIcon,
  Check,
  Loader2,
  Play,
  X,
} from "lucide-react"

// ── Sunrise Coral tokens ───────────────────────────────────────────────────
const coralGradient = "linear-gradient(135deg, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 15px rgba(255, 82, 82, 0.25)"

// ── Download state per puzzle ──────────────────────────────────────────────
// "idle"       — default, no action taken
// "picking"    — format picker popover is open
// "downloading"— fetch + canvas export in progress
// "done"       — download triggered, show brief checkmark
type DownloadState = "idle" | "picking" | "downloading" | "done"

// ── downloadImage ──────────────────────────────────────────────────────────
// Fetches the image URL, draws it onto an off-screen canvas, exports it as
// a Blob in the requested format, then triggers a <a> click to save the file.
//
// Why canvas? The browser's native <a download> only works for same-origin
// URLs. Unsplash (and most CDN) images are cross-origin, so we must re-draw
// them to a canvas first to get a downloadable Blob.
//
// @param imageUrl  — source URL of the puzzle image
// @param filename  — desired file name without extension
// @param format    — "image/jpeg" or "image/png"
async function downloadImage(
  imageUrl: string,
  filename: string,
  format: "image/jpeg" | "image/png"
): Promise<void> {
  // 1. Fetch the image as a Blob to sidestep CORS restrictions
  const response = await fetch(imageUrl)
  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)

  // 2. Draw the Blob onto a canvas so we can re-export in the chosen format
  const img = document.createElement("img")
  await new Promise<void>((resolve, reject) => {
    img.onload  = () => resolve()
    img.onerror = () => reject(new Error("Image load failed"))
    img.src = objectUrl
  })

  const canvas = document.createElement("canvas")
  canvas.width  = img.naturalWidth  || img.width
  canvas.height = img.naturalHeight || img.height

  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context unavailable")
  ctx.drawImage(img, 0, 0)

  // 3. Export canvas as Blob in the requested format
  const exportedBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
      format,
      // quality=0.95 for JPEG — good balance of file size vs fidelity
      format === "image/jpeg" ? 0.95 : undefined
    )
  })

  // 4. Trigger browser download via a temporary <a> element
  const ext = format === "image/jpeg" ? "jpg" : "png"
  const downloadUrl = URL.createObjectURL(exportedBlob)
  const anchor = document.createElement("a")
  anchor.href     = downloadUrl
  anchor.download = `${filename}.${ext}`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)

  // 5. Clean up object URLs to free memory
  URL.revokeObjectURL(objectUrl)
  URL.revokeObjectURL(downloadUrl)
}

// ── PuzzleCard ─────────────────────────────────────────────────────────────
// Renders a single puzzle as an image card with:
//   - Hover overlay with Play and Download buttons
//   - Format picker popover (JPG / PNG) triggered by Download
//   - Loading spinner and success checkmark during/after download
function PuzzleCard({ puzzle }: { puzzle: Puzzle }) {
  const [dlState, setDlState]         = useState<DownloadState>("idle")
  const [isHovered, setIsHovered]     = useState(false)
  const pickerRef                     = useRef<HTMLDivElement>(null)

  // Sanitise the puzzle title for use as a filename:
  // replace spaces with hyphens, strip non-alphanumeric characters
  const safeFilename = puzzle.title
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    || "puzzit-image"

  // ── handleDownload ────────────────────────────────────────────────────────
  // Called when the user selects JPG or PNG from the picker.
  // Transitions through: picking → downloading → done → idle
  const handleDownload = useCallback(
    async (format: "image/jpeg" | "image/png") => {
      setDlState("downloading")
      try {
        await downloadImage(puzzle.image, safeFilename, format)
        setDlState("done")
        // Reset to idle after 2s so the checkmark fades away
        setTimeout(() => setDlState("idle"), 2000)
      } catch (err) {
        console.error("Download failed:", err)
        setDlState("idle")
      }
    },
    [puzzle.image, safeFilename]
  )

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        // Close the picker if the user mouses away without choosing
        if (dlState === "picking") setDlState("idle")
      }}
    >
      {/* ── Puzzle image ──────────────────────────────────────────────────── */}
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={puzzle.image}
          alt={puzzle.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Dark gradient overlay — fades in on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* ── Hover action buttons ───────────────────────────────────────── */}
        <div className="absolute inset-0 flex items-end justify-between p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">

          {/* Play button — links to the puzzle play page */}
          <Link href={`/play/${puzzle.id}`}>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-md transition-transform hover:scale-110"
              aria-label={`Play ${puzzle.title}`}
            >
              <Play className="h-4 w-4 text-gray-800" fill="currentColor" />
            </button>
          </Link>

          {/* ── Download button + format picker ───────────────────────────
              Three states shown here:
              - idle/picking: coral download icon button
              - downloading:  spinning loader
              - done:         green checkmark
          ──────────────────────────────────────────────────────────────── */}
          <div className="relative" ref={pickerRef}>
            {dlState === "downloading" ? (
              // Spinner shown while fetch + canvas export runs
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-md">
                <Loader2 className="h-4 w-4 animate-spin text-gray-600" />
              </div>
            ) : dlState === "done" ? (
              // Checkmark shown briefly after successful download
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500 shadow-md">
                <Check className="h-4 w-4 text-white" />
              </div>
            ) : (
              // Default: coral download button
              <button
                onClick={(e) => {
                  e.preventDefault()
                  setDlState(dlState === "picking" ? "idle" : "picking")
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-transform hover:scale-110"
                style={{ background: coralGradient }}
                aria-label={`Download ${puzzle.title}`}
              >
                <Download className="h-4 w-4 text-white" />
              </button>
            )}

            {/* ── Format picker popover ──────────────────────────────────
                Appears above the download button when dlState === "picking".
                Two buttons: JPG (smaller file) and PNG (lossless quality).
                Closes automatically after a format is chosen.
            ──────────────────────────────────────────────────────────── */}
            {dlState === "picking" && (
              <div className="absolute bottom-11 right-0 z-20 w-36 overflow-hidden rounded-xl border border-border bg-card shadow-xl">
                {/* Picker header */}
                <div className="flex items-center justify-between border-b border-border px-3 py-2">
                  <span className="text-xs font-medium text-foreground">
                    Format
                  </span>
                  <button
                    onClick={() => setDlState("idle")}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Close format picker"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                {/* JPG option — smaller file size, good for sharing */}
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

                {/* PNG option — lossless, best quality */}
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
          </div>
        </div>
      </div>

      {/* ── Card footer — puzzle metadata ─────────────────────────────────── */}
      <div className="p-3">
        <p className="truncate text-sm font-medium text-foreground">
          {puzzle.title}
        </p>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="capitalize">{puzzle.difficulty}</span>
          <span>·</span>
          <span>{puzzle.pieces} pieces</span>
          {puzzle.bestTime && (
            <>
              <span>·</span>
              <span>
                {Math.floor(puzzle.bestTime / 60)}:
                {(puzzle.bestTime % 60).toString().padStart(2, "0")}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ── GalleryPage ────────────────────────────────────────────────────────────
// Main page component. Renders the header, stats bar, and the puzzle grid.
// Empty state shown when the user has no puzzles yet.
export default function GalleryPage() {
  const { puzzles } = usePuzzles()

  return (
    <div className="space-y-8">

      {/* ── Page header ─────────────────────────────────────────────────────
          Title + subtitle + total puzzle count badge.
      ──────────────────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
            Your Gallery
          </h1>
          <p className="mt-1 text-muted-foreground">
            Browse and download your puzzle images
          </p>
        </div>

        {/* Puzzle count badge */}
        {puzzles.length > 0 && (
          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white"
            style={{ background: coralGradient, boxShadow: coralShadow }}
          >
            <ImageIcon className="h-4 w-4" />
            {puzzles.length} {puzzles.length === 1 ? "puzzle" : "puzzles"}
          </div>
        )}
      </div>

      {/* ── Download instructions banner ──────────────────────────────────── */}
      {puzzles.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
          <div
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
            style={{ background: coralGradient }}
          >
            <Download className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              How to download
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Hover over any puzzle image and click the{" "}
              <span className="font-medium text-foreground">coral download button</span>
              {" "}to choose between JPG (smaller file) or PNG (best quality).
            </p>
          </div>
        </div>
      )}

      {/* ── Puzzle grid ───────────────────────────────────────────────────── */}
      {puzzles.length === 0 ? (

        // ── Empty state ────────────────────────────────────────────────────
        <div className="rounded-3xl border border-dashed border-border bg-card p-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent">
            <ImageIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 font-medium text-foreground">No images yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first puzzle to see it appear here
          </p>
          <Link href="/create" className="mt-6 inline-block">
            <Button
              className="rounded-full text-white shadow-lg transition-all hover:opacity-90"
              style={{ background: coralGradient, boxShadow: coralShadow }}
            >
              Create First Puzzle
            </Button>
          </Link>
        </div>

      ) : (

        // ── Image grid ─────────────────────────────────────────────────────
        // Responsive: 1 col on mobile, 2 on tablet, 3 on desktop, 4 on wide
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {puzzles.map((puzzle) => (
            <PuzzleCard key={puzzle.id} puzzle={puzzle} />
          ))}
        </div>

      )}
    </div>
  )
}