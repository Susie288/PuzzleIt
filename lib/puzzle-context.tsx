"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { supabase } from "@/lib/supabase"

// ── Puzzle type ────────────────────────────────────────────────────────────
export interface Puzzle {
  id: string
  title: string
  image: string
  createdAt: Date
  difficulty: "easy" | "medium" | "hard"
  pieces: number
  bestTime?: number
  bestMoves?: number
  shareLink?: string
  shareCode?: string
  isPublic: boolean // ← controls RLS visibility for shared puzzles
}

interface PuzzleContextType {
  puzzles: Puzzle[]
  currentPuzzle: Puzzle | null
  isLoading: boolean
  addPuzzle: (puzzle: Omit<Puzzle, "id" | "createdAt">) => Promise<Puzzle>
  setCurrentPuzzle: (puzzle: Puzzle | null) => void
  updatePuzzle: (id: string, updates: Partial<Puzzle>) => Promise<void>
  deletePuzzle: (id: string) => Promise<void>
  renamePuzzle: (id: string, newTitle: string) => Promise<void>
  generateShareCode: (puzzleId: string) => Promise<string>
  getPuzzleByShareCode: (code: string) => Promise<Puzzle | null>
}

const PuzzleContext = createContext<PuzzleContextType | undefined>(undefined)

// ── Row → Puzzle mapper ────────────────────────────────────────────────────
// Converts Supabase snake_case row → camelCase Puzzle type.
// is_public defaults to false if the column returns null (older rows).
function rowToPuzzle(row: Record<string, unknown>): Puzzle {
  return {
    id:         row.id         as string,
    title:      row.title      as string,
    image:      row.image      as string,
    createdAt:  new Date(row.created_at as string),
    difficulty: row.difficulty as Puzzle["difficulty"],
    pieces:     row.pieces     as number,
    bestTime:   row.best_time  as number | undefined,
    bestMoves:  row.best_moves as number | undefined,
    shareLink:  row.share_link as string | undefined,
    shareCode:  row.share_code as string | undefined,
    isPublic:   (row.is_public as boolean) ?? false, // ← new field
  }
}

// ── Provider ───────────────────────────────────────────────────────────────
export function PuzzleProvider({ children }: { children: ReactNode }) {
  const [puzzles, setPuzzles]             = useState<Puzzle[]>([])
  const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(null)
  const [isLoading, setIsLoading]         = useState(true)

  useEffect(() => {
    async function fetchPuzzles() {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from("puzzles")
          .select("*")
          .order("created_at", { ascending: false })

        if (error) {
          console.error("PuzzleContext: fetch failed", error)
          return
        }
        setPuzzles((data ?? []).map(rowToPuzzle))
      } finally {
        setIsLoading(false)
      }
    }

    fetchPuzzles()

    const channel = supabase
      .channel("puzzles-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "puzzles" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setPuzzles((prev) => [
              rowToPuzzle(payload.new as Record<string, unknown>),
              ...prev,
            ])
          }
          if (payload.eventType === "UPDATE") {
            setPuzzles((prev) =>
              prev.map((p) =>
                p.id === (payload.new as Record<string, unknown>).id
                  ? rowToPuzzle(payload.new as Record<string, unknown>)
                  : p
              )
            )
          }
          if (payload.eventType === "DELETE") {
            setPuzzles((prev) =>
              prev.filter(
                (p) => p.id !== (payload.old as Record<string, unknown>).id
              )
            )
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  // ── addPuzzle ─────────────────────────────────────────────────────────────
  // is_public defaults to false on creation.
  // The user can make it public later from the share page.
  const addPuzzle = async (
    puzzleData: Omit<Puzzle, "id" | "createdAt">
  ): Promise<Puzzle> => {
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      console.error("PuzzleContext: no authenticated user", userError)
      throw new Error("You must be logged in to create a puzzle")
    }

    const { data, error } = await supabase
      .from("puzzles")
      .insert({
        user_id:    user.id,
        title:      puzzleData.title,
        image:      puzzleData.image,
        difficulty: puzzleData.difficulty,
        pieces:     puzzleData.pieces,
        is_public:  puzzleData.isPublic ?? false, // ← always insert with a value
      })
      .select()
      .single()

    if (error || !data) {
      console.error("PuzzleContext: addPuzzle failed —", error?.message, error?.details, error?.hint)
      throw new Error(error?.message || "Failed to create puzzle")
    }

    const newPuzzle = rowToPuzzle(data)
    setPuzzles((prev) => [newPuzzle, ...prev])
    return newPuzzle
  }

  // ── updatePuzzle ──────────────────────────────────────────────────────────
  // KEY ADDITION: isPublic → is_public so the share page privacy toggle
  // actually persists to Supabase and the RLS policy takes effect.
  const updatePuzzle = async (
    id: string,
    updates: Partial<Puzzle>
  ): Promise<void> => {
    const dbUpdates: Record<string, unknown> = {}
    if (updates.title      !== undefined) dbUpdates.title      = updates.title
    if (updates.image      !== undefined) dbUpdates.image      = updates.image
    if (updates.difficulty !== undefined) dbUpdates.difficulty = updates.difficulty
    if (updates.pieces     !== undefined) dbUpdates.pieces     = updates.pieces
    if (updates.bestTime   !== undefined) dbUpdates.best_time  = updates.bestTime
    if (updates.bestMoves  !== undefined) dbUpdates.best_moves = updates.bestMoves
    if (updates.shareLink  !== undefined) dbUpdates.share_link = updates.shareLink
    if (updates.shareCode  !== undefined) dbUpdates.share_code = updates.shareCode
    if (updates.isPublic   !== undefined) dbUpdates.is_public  = updates.isPublic
    // ↑ this line was missing — without it, the privacy toggle never saved

    // Optimistic update — UI responds instantly before Supabase confirms
    setPuzzles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    )

    const { error } = await supabase
      .from("puzzles")
      .update(dbUpdates)
      .eq("id", id)

    if (error) {
      console.error("PuzzleContext: updatePuzzle failed", error)
      const { data } = await supabase
        .from("puzzles")
        .select("*")
        .order("created_at", { ascending: false })
      setPuzzles((data ?? []).map(rowToPuzzle))
    }
  }

  // ── deletePuzzle ──────────────────────────────────────────────────────────
  const deletePuzzle = async (id: string): Promise<void> => {
    setPuzzles((prev) => prev.filter((p) => p.id !== id))

    const { error } = await supabase
      .from("puzzles")
      .delete()
      .eq("id", id)

    if (error) {
      console.error("PuzzleContext: deletePuzzle failed", error)
      const { data } = await supabase
        .from("puzzles")
        .select("*")
        .order("created_at", { ascending: false })
      setPuzzles((data ?? []).map(rowToPuzzle))
    }
  }

  // ── renamePuzzle ──────────────────────────────────────────────────────────
  const renamePuzzle = async (id: string, newTitle: string): Promise<void> => {
    const trimmed = newTitle.trim()
    if (!trimmed) return
    await updatePuzzle(id, { title: trimmed })
  }

  // ── generateShareCode ─────────────────────────────────────────────────────
  const generateShareCode = async (puzzleId: string): Promise<string> => {
    const puzzle = puzzles.find((p) => p.id === puzzleId)
    if (!puzzle) return ""
    if (puzzle.shareCode) return puzzle.shareCode

    const code = `${puzzleId}-${Date.now().toString(36)}`
    await updatePuzzle(puzzleId, { shareCode: code })
    return code
  }

  // ── getPuzzleByShareCode ───────────────────────────────────────────────────
  // Queries Supabase directly — works for any user on any device.
  // The "Anyone can view public puzzles" RLS policy allows reads when is_public = true.
  const getPuzzleByShareCode = async (code: string): Promise<Puzzle | null> => {
    const { data, error } = await supabase
      .from("puzzles")
      .select("*")
      .eq("share_code", code)
      .single()

    if (error || !data) {
      console.error("PuzzleContext: getPuzzleByShareCode failed", error)
      return null
    }
    return rowToPuzzle(data)
  }

  return (
    <PuzzleContext.Provider
      value={{
        puzzles,
        currentPuzzle,
        isLoading,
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