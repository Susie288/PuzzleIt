"use client"

import { useEffect, use } from "react"
import { useRouter } from "next/navigation"

// This page handles shared puzzle links and redirects to the shared puzzle viewer
export default function PuzzlePage({ params }: { params: Promise<{ puzzleId: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()

  useEffect(() => {
    // Redirect to the shared puzzle page
    router.replace(`/shared/${resolvedParams.puzzleId}`)
  }, [resolvedParams.puzzleId, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="mt-4 text-muted-foreground">Loading puzzle...</p>
      </div>
    </div>
  )
}
