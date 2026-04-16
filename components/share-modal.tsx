"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  X,
  Link as LinkIcon,
  Copy,
  Check,
  Mail,
  MessageCircle,
  Share2,
  ExternalLink,
} from "lucide-react"

// ── Sunrise Coral tokens ───────────────────────────────────────────────────
const coralGradient = "linear-gradient(to right, #FF5252, #FF8A65)"
const coralShadow   = "0 4px 15px rgba(255, 82, 82, 0.25)"

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  puzzleId: string
  puzzleTitle: string
}

export function ShareModal({
  isOpen,
  onClose,
  puzzleId,
  puzzleTitle,
}: ShareModalProps) {
  const router                    = useRouter()
  const [copied, setCopied]       = useState(false)
  const [shareLink, setShareLink] = useState("")

  // Build the share link once the modal opens and window is available
  useEffect(() => {
    if (isOpen && typeof window !== "undefined") {
      setShareLink(`${window.location.origin}/shared/${puzzleId}`)
    }
  }, [isOpen, puzzleId])

  // Copy share link to clipboard then show a brief "Copied!" confirmation
  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Web Share API — opens the native share sheet on mobile
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: puzzleTitle,
          text:  "Check out this puzzle I made!",
          url:   shareLink,
        })
      } catch {
        // User cancelled — no action needed
      }
    }
  }

  // Navigate to the full /share/[id] page and close the modal
  const handleGoToSharePage = () => {
    onClose()
    router.push(`/share/${puzzleId}`)
  }

  // Close modal when clicking the backdrop
  const handleBackdropClick = () => onClose()

  if (!isOpen) return null

  return (
    // ── Backdrop ────────────────────────────────────────────────────────────
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      {/* ── Modal card ────────────────────────────────────────────────────── */}
      <div
        className="w-full max-w-md animate-in zoom-in-95 fade-in rounded-3xl bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()} // prevent backdrop click from firing
      >

        {/* ── Header ──────────────────────────────────────────────────────── */}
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

          {/* ── Share link + Copy ────────────────────────────────────────── */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Puzzle Link
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={shareLink}
                  readOnly
                  className="rounded-xl border-border bg-input pl-10 pr-4 text-sm"
                />
              </div>
              {/* Copy button — Sunrise Coral */}
              <Button
                onClick={handleCopyLink}
                className="shrink-0 rounded-xl px-4 text-white border-0"
                style={{ background: coralGradient, boxShadow: coralShadow }}
              >
                {copied ? (
                  <><Check className="mr-2 h-4 w-4" />Copied</>
                ) : (
                  <><Copy className="mr-2 h-4 w-4" />Copy</>
                )}
              </Button>
            </div>
          </div>

          {/* ── Quick share buttons ──────────────────────────────────────── */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Quick Share
            </label>
            <div className="grid grid-cols-3 gap-3">

              {/* Email */}
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-4"
                onClick={() =>
                  window.open(
                    `mailto:?subject=Check out this puzzle: ${puzzleTitle}&body=I created a puzzle for you! Play it here: ${shareLink}`,
                    "_blank"
                  )
                }
              >
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-xs">Email</span>
              </Button>

              {/* WhatsApp */}
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-4"
                onClick={() =>
                  window.open(
                    `https://wa.me/?text=Check out this puzzle I made: ${puzzleTitle} ${shareLink}`,
                    "_blank"
                  )
                }
              >
                <MessageCircle className="h-5 w-5 text-green-500" />
                <span className="text-xs">WhatsApp</span>
              </Button>

              {/* More — native share sheet on mobile */}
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

          {/* ── View full share page ─────────────────────────────────────────
              This is the key fix — gives users access to the full /share/[id]
              page with the privacy toggle, stats, and all share options.
          ──────────────────────────────────────────────────────────────────── */}
          <button
            onClick={handleGoToSharePage}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
            View full share page
          </button>
        </div>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <div className="mt-6 flex justify-end">
          <Button
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}