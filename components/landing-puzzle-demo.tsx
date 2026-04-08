"use client"

// React hooks used:
// - useState: manage local component state (current image, solved flag, tick counter, pieces)
// - useEffect: run side effects (timers, reshuffling, solving) when state/props change
import { useState, useEffect } from "react"

// ─────────────────────────────────────────────
// DEMO IMAGE POOL
// Three Unsplash beach/ocean images used as puzzle sources.
// Each is cropped to a square (600×600) for consistent tiling.
// Add or swap URLs here to change what appears in the demo.
// ─────────────────────────────────────────────
const demoImages = [
  "https://plus.unsplash.com/premium_photo-1769789138818-d56334a9e3c3?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTd8fHB1enpsZSUyMGltYWdlc3xlbnwwfHwwfHx8MA%3D%3D",
  "https://media.istockphoto.com/id/671031226/photo/blooming-trees-in-spring.webp?a=1&b=1&s=612x612&w=0&k=20&c=3_JOGOPszwaXFwM5GeD-4gf2ymumD9pUAbxs466pNeQ=",
  "https://images.unsplash.com/photo-1561525140-c2a4cc68e4bd?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
]

// ─────────────────────────────────────────────
// TYPES
// Each puzzle piece tracks:
//   id              — unique key across all grids (imageIndex × 9 + pieceIndex)
//   correctPosition — where this piece belongs in the solved grid (0–8)
//   currentPosition — where this piece is right now (shuffled or solved)
// ─────────────────────────────────────────────
interface PuzzlePiece {
  id: number
  correctPosition: number
  currentPosition: number
}

// ─────────────────────────────────────────────
// UTILITY: Fisher-Yates shuffle
// Randomly reorders an array of numbers in place (on a copy).
// Used to scramble piece positions when a new puzzle starts.
// ─────────────────────────────────────────────
function shuffle(arr: number[]): number[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ─────────────────────────────────────────────
// UTILITY: makePieces
// Creates 9 scrambled puzzle pieces for a 3×3 grid.
// imageIndex is multiplied into the id so pieces from
// different images never share the same React key.
// ─────────────────────────────────────────────
function makePieces(imageIndex: number): PuzzlePiece[] {
  // Shuffle positions 0–8 to get the scrambled starting layout
  const positions = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])
  return Array.from({ length: 9 }, (_, i) => ({
    id: i + imageIndex * 9,       // unique id per image set
    correctPosition: i,           // where this piece belongs when solved
    currentPosition: positions[i], // where it starts (scrambled)
  }))
}

// ─────────────────────────────────────────────
// PROPS: PuzzleGrid
// imageUrl       — the source image to slice into tiles
// solved         — when true, all pieces animate to their correct positions
// animationOffset — integer delay multiplier so grids can cascade their solve animation
// ─────────────────────────────────────────────
interface PuzzleGridProps {
  imageUrl: string
  solved: boolean
  animationOffset?: number
}

// ─────────────────────────────────────────────
// COMPONENT: PuzzleGrid
// Renders a single 3×3 sliding-tile puzzle.
// Each tile is a div whose background-image is offset to show
// just its slice of the full image — no canvas or <img> splitting needed.
// ─────────────────────────────────────────────
function PuzzleGrid({ imageUrl, solved, animationOffset = 0 }: PuzzleGridProps) {
  // pieces holds the current scrambled/solved state of all 9 tiles
  const [pieces, setPieces] = useState<PuzzlePiece[]>(() => makePieces(animationOffset))

  // gridSize drives both the CSS grid columns and the background-size/position math
  const gridSize = 3

  // ── Re-shuffle whenever the image changes ──
  // When the parent cycles to a new image, reset to a fresh scramble
  useEffect(() => {
    setPieces(makePieces(animationOffset))
  }, [imageUrl, animationOffset])

  // ── Solve animation ──
  // When `solved` flips to true, wait (animationOffset × 180ms) then
  // snap every piece to its correctPosition. The offset makes the
  // second grid solve slightly after the first, creating a cascade effect.
  useEffect(() => {
    if (!solved) return
    const t = setTimeout(() => {
      setPieces((prev) =>
        prev.map((p) => ({ ...p, currentPosition: p.correctPosition }))
      )
    }, animationOffset * 180)
    return () => clearTimeout(t) // cleanup if component unmounts mid-timer
  }, [solved, animationOffset])

  // ── Re-shuffle when unsolved ──
  // When `solved` resets to false (new cycle starts), scramble pieces again
  useEffect(() => {
    if (solved) return
    setPieces(makePieces(animationOffset))
  }, [solved, animationOffset])

  // Build a lookup: position → piece, so we can render tiles in grid order (0–8)
  // rather than piece order. This means tile at slot 0 always renders top-left.
  const byPosition = pieces.reduce((acc, p) => {
    acc[p.currentPosition] = p
    return acc
  }, {} as Record<number, PuzzlePiece>)

  return (
    // CSS grid: 3 equal columns with small gaps between tiles
    <div
      className="grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
    >
      {Array.from({ length: 9 }).map((_, position) => {
        const piece = byPosition[position]
        if (!piece) return null

        // Calculate which column and row this piece BELONGS to in the solved image.
        // These drive the CSS background-position so each tile shows its correct slice.
        const col = piece.correctPosition % gridSize              // 0, 1, or 2
        const row = Math.floor(piece.correctPosition / gridSize)  // 0, 1, or 2

        // True when this tile is already in its correct slot (solved or coincidentally correct)
        const isInPlace = piece.currentPosition === piece.correctPosition

        return (
          <div
            key={piece.id}
            className="aspect-square overflow-hidden rounded-lg border border-white/20 shadow-sm"
            style={{
              // Show a slice of the full image using CSS background tricks:
              // backgroundSize: 300% × 300% means the full image spans the 3×3 grid
              // backgroundPosition: moves the image so only this tile's portion shows
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
              backgroundPosition: `${(col * 100) / (gridSize - 1)}% ${(row * 100) / (gridSize - 1)}%`,

              // Spring-bounce easing (0.34,1.56,0.64,1) gives each tile a satisfying pop.
              // Staggered delay: animationOffset shifts the whole grid; position*35ms
              // staggers individual tiles so they snap in one after another.
              transition: `transform 480ms cubic-bezier(0.34,1.56,0.64,1) ${animationOffset * 40 + position * 35}ms, box-shadow 300ms ease, opacity 400ms ease`,

              // Unsolved tiles shrink slightly and fade to visually signal they're misplaced
              transform: isInPlace ? "scale(1)" : "scale(0.92)",
              opacity: isInPlace ? 1 : 0.75,

              // Solved tiles get a coral glow; unsolved tiles have a neutral shadow
              boxShadow: isInPlace
                ? "0 2px 8px rgba(255,82,82,0.18)"
                : "0 1px 3px rgba(0,0,0,0.12)",
            }}
          />
        )
      })}
    </div>
  )
}

// ─────────────────────────────────────────────
// COMPONENT: LandingPuzzleDemo (main export)
// Orchestrates the full demo:
//   1. Displays two PuzzleGrids side by side (current + next image)
//   2. Runs a timed loop: scramble → solve → advance image → repeat
//   3. Shows navigation dots to manually jump between images
// ─────────────────────────────────────────────
export function LandingPuzzleDemo() {
  // Which image (by index) the left/primary grid is showing
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  // Whether both grids are currently in their solved state
  const [solved, setSolved] = useState(false)

  // Incrementing counter that re-triggers the shuffle→solve→next cycle.
  // Using a tick instead of depending on currentImageIndex avoids stale closures.
  const [tick, setTick] = useState(0)

  // ── Main animation cycle ──
  // Fires every time `tick` increments (i.e. each new image cycle):
  //   t=0ms    → reset to shuffled (setSolved(false) triggers re-shuffle in PuzzleGrid)
  //   t=1800ms → solve both grids (staggered by animationOffset inside PuzzleGrid)
  //   t=5000ms → advance to next image, increment tick to restart the cycle
  useEffect(() => {
    // Start each cycle in shuffled state
    setSolved(false)

    // Trigger the solve animation after 1.8 seconds
    const solveTimer = setTimeout(() => setSolved(true), 1800)

    // After 5 seconds total, move to the next image and restart the cycle
    const nextTimer = setTimeout(() => {
      setCurrentImageIndex((prev) => (prev + 1) % demoImages.length)
      setTick((t) => t + 1) // incrementing tick re-runs this effect
    }, 5000)

    // Clean up both timers if the component unmounts before they fire
    return () => {
      clearTimeout(solveTimer)
      clearTimeout(nextTimer)
    }
  }, [tick]) // only re-run when tick changes

  // The left grid shows the current image; the right grid previews the next one
  const currentImage = demoImages[currentImageIndex]
  const nextImage = demoImages[(currentImageIndex + 1) % demoImages.length]

  return (
    <div className="flex flex-col items-center gap-6">

      {/* ── Two puzzle grids side by side ── */}
      <div className="flex w-full max-w-2xl items-center justify-center gap-4 md:gap-6">

        {/* LEFT GRID — current image, solves first (animationOffset=0) */}
        <div
          className="w-full max-w-[260px] rounded-2xl p-[3px] shadow-xl"
          style={{
            // 3px gradient border using the padding trick:
            // the gradient shows through the 3px padding around the inner white card
            background: "linear-gradient(135deg, #FF5252, #FF8A65, #FFD54F)",
          }}
        >
          <div className="rounded-[14px] bg-card p-3">
            <PuzzleGrid
              imageUrl={currentImage}
              solved={solved}
              animationOffset={0} // solves immediately when `solved` becomes true
            />
          </div>
        </div>

        {/* CENTER DIVIDER — animated arrow + "Share" label */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-md"
            style={{ background: "linear-gradient(135deg, #FF5252, #FF8A65)" }}
          >
            {/* Arrow icon with horizontal bounce animation defined in <style> below */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              style={{ animation: "puzzit-bounce 1.2s ease-in-out infinite" }}
            >
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {/* Label reinforcing the "share a puzzle link" concept */}
          <span
            className="text-[10px] font-medium tracking-wide uppercase"
            style={{ color: "#FF8A65" }}
          >
            Share
          </span>
        </div>

        {/* RIGHT GRID — next image preview, solves with a slight delay (animationOffset=5)
            animationOffset=5 means it waits 5×180ms = 900ms longer than the left grid,
            creating a satisfying left-to-right cascade */}
        <div
          className="w-full max-w-[260px] rounded-2xl p-[3px] shadow-xl"
          style={{
            // Reversed gradient so the two borders feel visually complementary
            background: "linear-gradient(135deg, #FFD54F, #FF8A65, #FF5252)",
          }}
        >
          <div className="rounded-[14px] bg-card p-3">
            <PuzzleGrid
              imageUrl={nextImage}
              solved={solved}
              animationOffset={5} // delayed solve to create cascade effect
            />
          </div>
        </div>
      </div>

      {/* ── Image navigation dots ──
          One dot per image. Active dot expands to a pill (w-6).
          Clicking a dot jumps to that image and restarts the cycle. */}
      <div className="flex justify-center gap-2">
        {demoImages.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setCurrentImageIndex(index)
              setTick((t) => t + 1) // restart the cycle from this image
            }}
            className="h-2 rounded-full transition-all duration-300"
            style={{
              width: index === currentImageIndex ? "24px" : "8px", // active = pill shape
              background:
                index === currentImageIndex
                  ? "#FF5252"                    // active dot = coral red
                  : "oklch(0.5 0.02 25 / 0.3)", // inactive dot = semi-transparent
            }}
            aria-label={`View image ${index + 1}`}
          />
        ))}
      </div>

      {/* ── Keyframe definition for the arrow bounce animation ──
          Defined inline so it's scoped to this component and doesn't
          pollute globals.css. The arrow nudges 4px right at 50% then resets. */}
      <style>{`
        @keyframes puzzit-bounce {
          0%, 100% { transform: translateX(0); }
          50%       { transform: translateX(4px); }
        }
      `}</style>
    </div>
  )
}