"use client"

import { useState, useEffect, use } from "react"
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
  Play
} from "lucide-react"

export default function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const { puzzles, updatePuzzle } = usePuzzles()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [copied, setCopied] = useState(false)
  const [shareLink, setShareLink] = useState("")
  const [isPrivate, setIsPrivate] = useState(true)

  useEffect(() => {
    const foundPuzzle = puzzles.find((p) => p.id === resolvedParams.id)
    if (foundPuzzle) {
      setPuzzle(foundPuzzle)
      // Generate share link using current origin
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
      const link = `${baseUrl}/shared/${foundPuzzle.id}`
      setShareLink(link)
      if (!foundPuzzle.shareLink) {
        updatePuzzle(foundPuzzle.id, { shareLink: link })
      }
    }
  }, [resolvedParams.id, puzzles, updatePuzzle])

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (!puzzle) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.push("/dashboard")}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>

      {/* Puzzle Preview Card */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
        {/* Image */}
        <div className="relative aspect-[16/9]">
          <Image
            src={puzzle.image}
            alt={puzzle.title}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h1 className="text-2xl font-semibold text-white">{puzzle.title}</h1>
            <div className="mt-2 flex items-center gap-4 text-white/80">
              <span className="capitalize">{puzzle.difficulty}</span>
              <span>{puzzle.pieces} pieces</span>
            </div>
          </div>
        </div>

        {/* Stats */}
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

        {/* Share Options */}
        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Share This Puzzle</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Let friends and family enjoy this memory puzzle
            </p>
          </div>

          {/* Privacy Toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-border bg-accent/30 p-4">
            <div className="flex items-center gap-3">
              {isPrivate ? (
                <Lock className="h-5 w-5 text-primary" />
              ) : (
                <Globe className="h-5 w-5 text-primary" />
              )}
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

          {/* Share Link */}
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
                className="rounded-xl bg-gradient-to-r from-[] to-[oklch(0.65_0.2_10)] px-4 text-white"
              >
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Quick Share */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Quick Share</label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-6"
                onClick={() => {
                  window.open(
                    `mailto:?subject=Check out this puzzle: ${puzzle.title}&body=I created a puzzle for you! Play it here: ${shareLink}`,
                    "_blank"
                  )
                }}
              >
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-sm">Email</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-6"
                onClick={() => {
                  window.open(
                    `https://wa.me/?text=Check out this puzzle I made: ${puzzle.title} ${shareLink}`,
                    "_blank"
                  )
                }}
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

          {/* Actions */}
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
              className="flex-1 rounded-xl bg-gradient-to-r from-[oklch(0.75_0.15_350)] to-[oklch(0.65_0.2_10)] py-6 text-white"
            >
              Create New Puzzle
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
