"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { usePuzzles } from "@/lib/puzzle-context"
import { Search, Plus, Play, Share2, MoreHorizontal, Trash2, Clock, Puzzle, Sparkles, Pencil, Check, X } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function DashboardPage() {
  const { user } = useAuth()
  const { puzzles, deletePuzzle, renamePuzzle } = usePuzzles()
  const [searchQuery, setSearchQuery] = useState("")

  // ── Rename state ─────────────────────────────────────────────────────────
  // renamingId   — id of the puzzle currently being renamed (null = none)
  // renameValue  — controlled value of the inline rename input
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")

  // Open the inline rename input for a given puzzle card
  const startRename = (id: string, currentTitle: string) => {
    setRenamingId(id)
    setRenameValue(currentTitle)
  }

  // Commit the new name — calls renamePuzzle from context then closes input
  const commitRename = (id: string) => {
    const trimmed = renameValue.trim()
    if (trimmed) renamePuzzle(id, trimmed)
    setRenamingId(null)
  }

  // Cancel without saving
  const cancelRename = () => setRenamingId(null)

  const filteredPuzzles = puzzles.filter((puzzle) =>
    puzzle.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-8">

      {/* ── Welcome Section ──────────────────────────────────────────────────
          Greeting uses the logged-in user's first name.
          No colour changes needed here — uses semantic tokens only.
      ──────────────────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Your puzzles are waiting to be explored
          </p>
        </div>
      </div>

      {/* ── Search Bar ───────────────────────────────────────────────────────
          Filters the puzzle grid in real time as the user types.
          Uses semantic tokens (bg-card, border-border) — no colour fix needed.
      ──────────────────────────────────────────────────────────────────────── */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search puzzles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="rounded-xl border-border bg-card pl-11 py-5"
        />
      </div>

      {/* ── New Memory Banner ────────────────────────────────────────────────
          FIXED: oklch(0.75_0.15_350) → oklch(0.65_0.2_10) pink gradient
          replaced with Sunrise Coral: #FF5252 → #FF8A65.
          The subtle right-edge highlight (from-white/10) is kept as-is.
      ──────────────────────────────────────────────────────────────────────── */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 text-white md:p-8"
        style={{
          background: "linear-gradient(to right, #FF5252, #FF8A65)",
          boxShadow: "0 8px 32px rgba(255, 82, 82, 0.25)",
        }}
      >
        {/* Subtle right-edge shimmer overlay — unchanged */}
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-white/10 to-transparent" />

        <div className="relative z-10 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            {/* Icon badge — white/20 backdrop matches the coral background */}
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Got a new image?</h2>
              <p className="mt-1 text-white/80">
                Turn any photo into an interactive puzzle and share it
              </p>
            </div>
          </div>

          {/* CTA button — white bg with coral text to contrast the banner */}
          <Link href="/create">
            <Button
              className="rounded-full bg-white px-6 font-semibold shadow-lg transition-all hover:bg-white/90"
              style={{ color: "#FF5252" }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create New Puzzle
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Recent Puzzles ───────────────────────────────────────────────────
          Grid of puzzle cards. Empty state shown when no puzzles exist yet.
      ──────────────────────────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-xl font-semibold text-foreground">Your Recent Puzzles</h2>

        {filteredPuzzles.length === 0 ? (
          // ── Empty state ─────────────────────────────────────────────────
          // FIXED: oklch(...) gradient on "Create First Puzzle" button
          // replaced with Sunrise Coral hex tokens.
          <div className="mt-6 rounded-3xl border border-dashed border-border bg-card p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent">
              <Puzzle className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-medium text-foreground">No puzzles yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your first puzzle to get started
            </p>
            <Link href="/create" className="mt-6 inline-block">
              <Button
                className="rounded-full text-white shadow-lg transition-all hover:opacity-90"
                style={{
                  background: "linear-gradient(to right, #FF5252, #FF8A65)",
                  boxShadow: "0 4px 15px rgba(255, 82, 82, 0.25)",
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create First Puzzle
              </Button>
            </Link>
          </div>
        ) : (
          // ── Puzzle cards grid ────────────────────────────────────────────
          // Cards use semantic tokens only — no colour fix needed here.
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPuzzles.map((puzzle) => (
              <div
                key={puzzle.id}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:shadow-lg"
              >
                {/* Puzzle thumbnail */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={puzzle.image}
                    alt={puzzle.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

                  {/* Play button — appears on hover */}
                  <Link
                    href={`/play/${puzzle.id}`}
                    className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform hover:scale-110">
                      <Play className="h-6 w-6 text-primary" fill="currentColor" />
                    </div>
                  </Link>
                </div>

                {/* Card content */}
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1 mr-2">

                      {/* ── Inline rename input ─────────────────────────────
                          Shown only when this card's id matches renamingId.
                          Enter key commits; Escape cancels; blur also commits.
                          Auto-selects all text so user can type immediately.
                      ──────────────────────────────────────────────────────── */}
                      {renamingId === puzzle.id ? (
                        <div className="flex items-center gap-1">
                          <Input
                            autoFocus
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitRename(puzzle.id)
                              if (e.key === "Escape") cancelRename()
                            }}
                            onBlur={() => commitRename(puzzle.id)}
                            className="h-7 rounded-lg border-border bg-input px-2 text-sm font-medium"
                          />
                          {/* Confirm button */}
                          <button
                            onMouseDown={(e) => {
                              // prevent input blur firing before click
                              e.preventDefault()
                              commitRename(puzzle.id)
                            }}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-accent"
                            aria-label="Confirm rename"
                          >
                            <Check className="h-3.5 w-3.5 text-primary" />
                          </button>
                          {/* Cancel button */}
                          <button
                            onMouseDown={(e) => {
                              e.preventDefault()
                              cancelRename()
                            }}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-accent"
                            aria-label="Cancel rename"
                          >
                            <X className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                        </div>
                      ) : (
                        // Normal title display when not renaming
                        <h3 className="truncate font-medium text-foreground">
                          {puzzle.title}
                        </h3>
                      )}

                      <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="capitalize">{puzzle.difficulty}</span>
                        <span>{puzzle.pieces} pieces</span>
                      </div>
                    </div>

                    {/* Actions dropdown */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 shrink-0 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl">
                        <DropdownMenuItem asChild>
                          <Link href={`/play/${puzzle.id}`} className="cursor-pointer">
                            <Play className="mr-2 h-4 w-4" />
                            Play
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/share/${puzzle.id}`} className="cursor-pointer">
                            <Share2 className="mr-2 h-4 w-4" />
                            Share
                          </Link>
                        </DropdownMenuItem>

                        {/* ── Rename item ──────────────────────────────────
                            Opens the inline input on the card title.
                            Separated from destructive Delete by a divider.
                        ──────────────────────────────────────────────────── */}
                        <DropdownMenuItem
                          onClick={() => startRename(puzzle.id, puzzle.title)}
                          className="cursor-pointer"
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Rename
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          onClick={() => deletePuzzle(puzzle.id)}
                          className="cursor-pointer text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Best time badge */}
                  {puzzle.bestTime && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Best: {formatTime(puzzle.bestTime)}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Memory Challenge Section ─────────────────────────────────────────
          FIXED: oklch(...) pink gradient on the circular puzzle icon badge
          replaced with Sunrise Coral: #FF5252 → #FF8A65.
          The inner bg-card cutout ring effect is preserved unchanged.
      ──────────────────────────────────────────────────────────────────────── */}
      {puzzles.length > 0 && (
        <div className="rounded-3xl border border-border bg-card p-6 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Puzzle Challenge</h2>
              <p className="mt-1 text-muted-foreground">
                Beat your record! Your best streak is {puzzles.filter(p => p.bestTime).length} puzzles completed
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                {/* Score uses text-primary which now resolves to Sunrise Coral */}
                <div className="text-2xl font-bold text-primary">
                  {puzzles.filter(p => p.bestTime).length}/{puzzles.length}
                </div>
                <div className="text-sm text-muted-foreground">Puzzles Solved</div>
              </div>

              {/* Circular badge — Sunrise Coral gradient ring with white inner cutout */}
              <div
                className="h-12 w-12 rounded-full p-0.5"
                style={{
                  background: "linear-gradient(135deg, #FF5252, #FF8A65)",
                }}
              >
                <div className="flex h-full w-full items-center justify-center rounded-full bg-card">
                  <Puzzle className="h-5 w-5 text-primary" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}