"use client"

// ── Imports ────────────────────────────────────────────────────────────────
// `Image` added from next/image to render the PuzzIt brand icon.
// `Puzzle` lucide icon removed — replaced by the actual brand image asset.
import Link from "next/link"
import Image from "next/image"

import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { Home, Settings, LogOut, Plus, User, Images } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useEffect } from "react"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isLoading, logout } = useAuth()

  // Redirect to login if the user is not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  // ── Loading state ─────────────────────────────────────────────────────────
  // Spinner uses border-primary so it inherits the theme's accent color.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  // Render nothing while redirect is in progress
  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">

      {/* ── Header ───────────────────────────────────────────────────────────
          Sticky nav bar with frosted-glass effect (bg-card/80 + backdrop-blur).
          Contains: logo, "New Puzzle" CTA, and user avatar dropdown.
      ──────────────────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">

          {/* Logo — PuzzIt brand icon + name, links to dashboard home */}
          <Link href="/dashboard" className="flex items-center gap-2">

            {/* ── Logo icon ──────────────────────────────────────────────────
                Replaced: oklch(...) gradient div wrapping <Puzzle /> icon
                With: actual PuzzIt brand image asset (/puzzit_icon.png).
                rounded-xl matches the landing page and auth layout header.
            ──────────────────────────────────────────────────────────────── */}
            <Image
              src="/puzzit_icon.png"
              alt="PuzzIt logo"
              width={36}
              height={36}
              className="rounded-xl"
            />

            {/* Brand name updated: "Memory Puzzle" → "PuzzIt" */}
            <span className="text-xl font-semibold text-foreground">PuzzleIt</span>
          </Link>

          <div className="flex items-center gap-3">

            {/* ── New Puzzle CTA button ──────────────────────────────────────
                Gradient updated: oklch(...) pink → Sunrise Coral hex tokens.
                from-[#FF5252] = coral red  |  to-[#FF8A65] = soft orange.
                shadow updated to use explicit coral hex for consistent glow.
            ──────────────────────────────────────────────────────────────── */}
            <Link href="/create">
              <Button className="rounded-full bg-gradient-to-r from-[#FF5252] to-[#FF8A65] text-white shadow-md shadow-[#FF5252]/20">
                <Plus className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">New Puzzle</span>
              </Button>
            </Link>

            

              <Link href="/gallery">
                <Images className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">Gallery</span>
              </Link>

            {/* ── User avatar dropdown ───────────────────────────────────────
                Avatar circle gradient updated: oklch(...) → Sunrise Coral.
                Shows user name + email at the top, then nav links, then logout.
            ──────────────────────────────────────────────────────────────── */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  {/* Avatar circle — Sunrise Coral gradient background */}
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5252] to-[#FF8A65]">
                    <User className="h-5 w-5 text-white" />
                  </div>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                {/* User info summary at top of dropdown */}
                <div className="px-3 py-2">
                  <p className="font-medium text-foreground">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="cursor-pointer">
                    <Home className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Logout — red destructive color to signal a critical action */}
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          </div>
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────────────────────────────
          Slot for all dashboard child pages (puzzles list, create, settings…)
      ──────────────────────────────────────────────────────────────────────── */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>

    </div>
  )
}