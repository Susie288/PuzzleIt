"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

// ── Puzzle type ────────────────────────────────────────────────────────────
export interface Puzzle {
  id: string
  title: string
  image: string        // base64 data URL — persists across sessions
  createdAt: Date
  difficulty: "easy" | "medium" | "hard"
  pieces: number
  bestTime?: number
  bestMoves?: number
  shareLink?: string
  shareCode?: string
}

interface PuzzleContextType {
  puzzles: Puzzle[]
  currentPuzzle: Puzzle | null
  addPuzzle: (puzzle: Omit<Puzzle, "id" | "createdAt">) => Puzzle
  setCurrentPuzzle: (puzzle: Puzzle | null) => void
  updatePuzzle: (id: string, updates: Partial<Puzzle>) => void
  deletePuzzle: (id: string) => void
  renamePuzzle: (id: string, newTitle: string) => void
  generateShareCode: (puzzleId: string) => string
  getPuzzleByShareCode: (code: string) => Puzzle | null
}

const PuzzleContext = createContext<PuzzleContextType | undefined>(undefined)

// ── localStorage key ───────────────────────────────────────────────────────
// Single key for all puzzles. Centralised here so it's easy to change.
const STORAGE_KEY = "puzzit_puzzles"

// ── Sample puzzles ─────────────────────────────────────────────────────────
// These are Unsplash https:// URLs so they render fine with both <img> and
// next/image without needing localStorage. They are only used as the
// initial fallback when no saved puzzles exist in localStorage yet.
const samplePuzzles: Puzzle[] = [
  {
    id: "1",
    title: "Family Picnic",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&h=300&fit=crop",
    createdAt: new Date("2024-01-15"),
    difficulty: "medium",
    pieces: 16,
    bestTime: 245,
    bestMoves: 42,
  },
  {
    id: "2",
    title: "Beach Sunset",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop",
    createdAt: new Date("2024-01-10"),
    difficulty: "easy",
    pieces: 9,
    bestTime: 180,
    bestMoves: 28,
  },
  {
    id: "3",
    title: "Mountain Adventure",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop",
    createdAt: new Date("2024-01-05"),
    difficulty: "hard",
    pieces: 25,
  },
  {
    id: "4",
    title: "Summer BBQ 2023",
    image: "https://images.unsplash.com/photo-1529262060677-80199d3f5599?w=400&h=300&fit=crop",
    createdAt: new Date("2023-12-20"),
    difficulty: "medium",
    pieces: 16,
    bestTime: 320,
    bestMoves: 55,
  },
]

// ── Helpers: serialize / deserialize ──────────────────────────────────────
// `createdAt` is stored as an ISO string in JSON. We must convert it back
// to a Date object when reading from localStorage, otherwise date methods
// like .toLocaleDateString() will throw at runtime.

function serializePuzzles(puzzles: Puzzle[]): string {
  return JSON.stringify(puzzles)
}

function deserializePuzzles(raw: string): Puzzle[] {
  const parsed = JSON.parse(raw)
  return parsed.map((p: Puzzle & { createdAt: string }) => ({
    ...p,
    createdAt: new Date(p.createdAt), // ISO string → Date object
  }))
}

// ── Initial state loader ───────────────────────────────────────────────────
// Runs once on mount. Reads saved puzzles from localStorage; falls back to
// samplePuzzles if nothing is stored yet (first visit).
// Wrapped in try/catch — corrupted localStorage data won't crash the app.
function loadFromStorage(): Puzzle[] {
  if (typeof window === "undefined") return samplePuzzles // SSR guard
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return samplePuzzles
    const saved = deserializePuzzles(raw)
    // If storage exists but is empty, still show sample puzzles
    return saved.length > 0 ? saved : samplePuzzles
  } catch {
    // JSON parse error or corrupted data — reset to samples
    console.warn("PuzzleContext: failed to load from localStorage, resetting.")
    return samplePuzzles
  }
}

// ── Provider ───────────────────────────────────────────────────────────────
export function PuzzleProvider({ children }: { children: ReactNode }) {

  // ── FIX: localStorage-backed initial state ───────────────────────────────
  // Before: useState(samplePuzzles) — in-memory only, wiped on every refresh.
  // After:  lazy initialiser reads from localStorage on first render, so
  //         user-created puzzles (stored as base64 images) survive refresh.
  const [puzzles, setPuzzles] = useState<Puzzle[]>(loadFromStorage)
  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(null)

  // ── FIX: sync puzzles → localStorage on every change ─────────────────────
  // Before: no persistence — state lived only in React memory.
  // After:  whenever `puzzles` updates (add / update / delete / rename),
  //         the new array is serialised and written to localStorage.
  //
  // ⚠️  localStorage cap is ~5MB. Base64 images are ~33% larger than the
  //     original file. Roughly 3–4 typical photos fit before hitting the
  //     limit. A backend/cloud storage migration later is a one-line change.
  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      localStorage.setItem(STORAGE_KEY, serializePuzzles(puzzles))
    } catch (e) {
      // Quota exceeded — inform developer but don't crash the UI
      console.warn("PuzzleContext: localStorage quota exceeded.", e)
    }
  }, [puzzles])

  // ── addPuzzle ─────────────────────────────────────────────────────────────
  // Prepends the new puzzle to the list (newest first in the dashboard grid).
  const addPuzzle = (puzzleData: Omit<Puzzle, "id" | "createdAt">) => {
    const newPuzzle: Puzzle = {
      ...puzzleData,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    setPuzzles((prev) => [newPuzzle, ...prev])
    return newPuzzle
  }

  // ── updatePuzzle ──────────────────────────────────────────────────────────
  // Generic partial update — merges `updates` into the matching puzzle.
  const updatePuzzle = (id: string, updates: Partial<Puzzle>) => {
    setPuzzles((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)))
  }

  // ── deletePuzzle ──────────────────────────────────────────────────────────
  // Removes the puzzle from state (and therefore from localStorage via the
  // useEffect above), freeing up the base64 storage space it occupied.
  const deletePuzzle = (id: string) => {
    setPuzzles((prev) => prev.filter((p) => p.id !== id))
  }

  // ── renamePuzzle ──────────────────────────────────────────────────────────
  // Dedicated shorthand for updating only the title field.
  // Trims whitespace and ignores empty strings.
  const renamePuzzle = (id: string, newTitle: string) => {
    const trimmed = newTitle.trim()
    if (!trimmed) return
    setPuzzles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title: trimmed } : p))
    )
  }

  // ── generateShareCode ─────────────────────────────────────────────────────
  // Creates a unique shareable code and saves it back onto the puzzle.
  const generateShareCode = (puzzleId: string): string => {
    const puzzle = puzzles.find((p) => p.id === puzzleId)
    if (!puzzle) return ""
    const code = `${puzzleId}-${Date.now().toString(36)}`
    updatePuzzle(puzzleId, { shareCode: code })
    return code
  }

  // ── getPuzzleByShareCode ───────────────────────────────────────────────────
  // Looks up a puzzle by the ID prefix embedded in its share code.
  const getPuzzleByShareCode = (code: string): Puzzle | null => {
    const puzzleId = code.split("-")[0]
    return puzzles.find((p) => p.id === puzzleId) || null
  }

  return (
    <PuzzleContext.Provider
      value={{
        puzzles,
        currentPuzzle,
        addPuzzle,
        setCurrentPuzzle,
        updatePuzzle,
        deletePuzzle,
        renamePuzzle,
        generateShareCode,
        getPuzzleByShareCode,
      }}
    >
      {children}
    </PuzzleContext.Provider>
  )
}

// ── usePuzzles hook ────────────────────────────────────────────────────────
export function usePuzzles() {
  const context = useContext(PuzzleContext)
  if (context === undefined) {
    throw new Error("usePuzzles must be used within a PuzzleProvider")
  }
  return context
}