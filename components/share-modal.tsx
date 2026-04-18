"use client"

// ── ShareModal ─────────────────────────────────────────────────────────────
// Adds a "Personal Message" textarea so the creator can attach a note to the
// shared link. The message is saved to Supabase via updatePuzzle() and shown
// to guests on the shared/[id] preview page.

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { usePuzzles } from "@/lib/puzzle-context"
import {
  X,
  Link as LinkIcon,
  Copy,
  Check,
  Mail,
  MessageCircle,
  Share2,
  ExternalLink,
  MessageSquare,
  Loader2,
} from "lucide-react"

const coralGradient = "linear-gradient(to right, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 15px rgba(255, 82, 82, 0.25)"

const MAX_MESSAGE = 160

interface ShareModalProps {
  isOpen:       boolean
  onClose:      () => void
  puzzleId:     string
  puzzleTitle:  string
}

export function ShareModal({
  isOpen,
  onClose,
  puzzleId,
  puzzleTitle,
}: ShareModalProps) {
  const router              = useRouter()
  const { puzzles, updatePuzzle } = usePuzzles()

  const [copied,      setCopied]      = useState(false)
  const [shareLink,   setShareLink]   = useState("")

  // ── Message state ──────────────────────────────────────────────────────
  // Initialised from the saved puzzle.shareMessage so re-opening the modal
  // shows whatever the creator last typed.
  const [message,   setMessage]   = useState("")
  const [saving,    setSaving]    = useState(false)
  const [saved,     setSaved]     = useState(false)

  // Sync share link and existing message when modal opens
  useEffect(() => {
    if (!isOpen) return
    if (typeof window !== "undefined") {
      setShareLink(`${window.location.origin}/shared/${puzzleId}`)
    }
    const puzzle = puzzles.find((p) => p.id === puzzleId)
    if (puzzle?.shareMessage) setMessage(puzzle.shareMessage)
    else setMessage("")
  }, [isOpen, puzzleId, puzzles])

  // ── Save message to Supabase ───────────────────────────────────────────
  const handleSaveMessage = async () => {
    if (!puzzleId) return
    setSaving(true)
    try {
      await updatePuzzle(puzzleId, { shareMessage: message.trim() })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error("ShareModal: failed to save message", err)
    } finally {
      setSaving(false)
    }
  }

  // Auto-save when the user stops typing (500 ms debounce)
  useEffect(() => {
    if (!isOpen || !puzzleId) return
    const timer = setTimeout(() => {
      handleSaveMessage()
    }, 500)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message])

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: puzzleTitle,
          text:  message.trim()
            ? `${message.trim()}\n\nPlay my puzzle: ${puzzleTitle}`
            : `Check out this puzzle I made!`,
          url: shareLink,
        })
      } catch { /* user cancelled */ }
    }
  }

  const handleGoToSharePage = () => {
    onClose()
    router.push(`/share/${puzzleId}`)
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md animate-in zoom-in-95 fade-in rounded-3xl bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Share Puzzle</h2>
            <p className="mt-0.5 text-sm text-muted-foreground truncate max-w-[260px]">
              {puzzleTitle}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 shrink-0 rounded-full p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-5">

          {/* ── Personal message ────────────────────────────────────────── */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                Personal Message
                <span className="text-xs font-normal text-muted-foreground">(optional)</span>
              </label>

              {/* Save indicator */}
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                {saving && <Loader2 className="h-3 w-3 animate-spin" />}
                {saved  && <Check   className="h-3 w-3 text-green-500" />}
                {saving ? "Saving…" : saved ? "Saved" : ""}
              </span>
            </div>

            <div className="relative">
              <Textarea
                placeholder="Hey! I made this puzzle for you — can you beat my time? 🧩"
                value={message}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_MESSAGE) setMessage(e.target.value)
                }}
                rows={3}
                className="resize-none rounded-xl border-border bg-input pr-12 text-sm"
              />
              {/* Character count */}
              <span className="absolute bottom-2 right-3 text-xs text-muted-foreground select-none">
                {message.length}/{MAX_MESSAGE}
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              Your message will appear on the puzzle page when friends open the link.
            </p>
          </div>

          {/* ── Share link + Copy ────────────────────────────────────────── */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Puzzle Link</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={shareLink}
                  readOnly
                  className="rounded-xl border-border bg-input pl-10 pr-4 text-sm"
                />
              </div>
              <Button
                onClick={handleCopyLink}
                className="shrink-0 rounded-xl px-4 text-white border-0"
                style={{ background: coralGradient, boxShadow: coralShadow }}
              >
                {copied
                  ? <><Check  className="mr-2 h-4 w-4" />Copied</>
                  : <><Copy   className="mr-2 h-4 w-4" />Copy</>}
              </Button>
            </div>
          </div>

          {/* ── Quick share ──────────────────────────────────────────────── */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Quick Share</label>
            <div className="grid grid-cols-3 gap-3">

              {/* Email — includes message in body if present */}
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-4"
                onClick={() => {
                  const body = message.trim()
                    ? `${message.trim()}\n\nPlay it here: ${shareLink}`
                    : `I created a puzzle for you! Play it here: ${shareLink}`
                  window.open(
                    `mailto:?subject=Check out this puzzle: ${puzzleTitle}&body=${encodeURIComponent(body)}`,
                    "_blank"
                  )
                }}
              >
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-xs">Email</span>
              </Button>

              {/* WhatsApp — includes message if present */}
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-4"
                onClick={() => {
                  const text = message.trim()
                    ? `${message.trim()}\n\n${puzzleTitle}: ${shareLink}`
                    : `Check out this puzzle I made: ${puzzleTitle} ${shareLink}`
                  window.open(
                    `https://wa.me/?text=${encodeURIComponent(text)}`,
                    "_blank"
                  )
                }}
              >
                <MessageCircle className="h-5 w-5 text-green-500" />
                <span className="text-xs">WhatsApp</span>
              </Button>

              {/* More — native share sheet */}
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-4"
                onClick={handleNativeShare}
              >
                <Share2 className="h-5 w-5 text-blue-500" />
                <span className="text-xs">More</span>
              </Button>
            </div>
          </div>

          {/* View full share page */}
          <button
            onClick={handleGoToSharePage}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
            View full share page
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}