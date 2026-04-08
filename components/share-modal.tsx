"use client"

import { useState, useEffect } from "react"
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
} from "lucide-react"

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  puzzleId: string
  puzzleTitle: string
}

export function ShareModal({ isOpen, onClose, puzzleId, puzzleTitle }: ShareModalProps) {
  const [copied, setCopied] = useState(false)
  const [shareLink, setShareLink] = useState("")

  useEffect(() => {
    if (isOpen && typeof window !== "undefined") {
      setShareLink(`${window.location.origin}/shared/${puzzleId}`)
    }
  }, [isOpen, puzzleId])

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
          text: "Check out this puzzle I made!",
          url: shareLink,
        })
      } catch {
        // User cancelled sharing
      }
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div 
        className="w-full max-w-md animate-in zoom-in-95 fade-in rounded-3xl bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-foreground">Share Puzzle</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0 rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <p className="text-muted-foreground">
            Share this puzzle link with friends and family so they can play the exact same puzzle!
          </p>

          {/* Share Link */}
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
                className="rounded-xl bg-gradient-to-r from-[#FF5252] to-[#FF8A65] px-4 text-white"
              >
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copied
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

          {/* Quick Share Options */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Quick Share</label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-4"
                onClick={() => {
                  window.open(
                    `mailto:?subject=Check out this puzzle: ${puzzleTitle}&body=I created a puzzle for you! Play it here: ${shareLink}`,
                    "_blank"
                  )
                }}
              >
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-xs">Email</span>
              </Button>
              <Button
                variant="outline"
                className="flex-col gap-2 rounded-xl border-border py-4"
                onClick={() => {
                  window.open(
                    `https://wa.me/?text=Check out this puzzle I made: ${puzzleTitle} ${shareLink}`,
                    "_blank"
                  )
                }}
              >
                <MessageCircle className="h-5 w-5 text-green-500" />
                <span className="text-xs">WhatsApp</span>
              </Button>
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
        </div>

        {/* Footer */}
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
