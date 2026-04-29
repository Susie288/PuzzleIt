"use client"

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
import { Analytics } from "@vercel/analytics/next"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router   = useRouter()
  const { user, isLoading, logout } = useAuth()

  useEffect(() => {
    if (!isLoading && !user) router.push("/login")
  }, [user, isLoading, router])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="flex min-h-screen flex-col bg-background">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">

          <Link href="/dashboard" className="flex items-center gap-2">
            <Image src="/puzzit_icon.png" alt="PuzzIt logo" width={36} height={36} className="rounded-xl" />
            <span className="text-xl font-semibold text-foreground">PuzzleIt</span>
          </Link>

          <div className="flex items-center gap-3">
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

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5252] to-[#FF8A65]">
                    <User className="h-5 w-5 text-white" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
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
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <main className="container mx-auto flex-1 px-4 py-6">
        {children}
      </main>

      {/* ── Footer ────────────────────────────────────────────────────────────
          Matches the auth layout footer exactly so both layouts feel unified.
          "Built by Susie.dev" uses the app's Sunrise Coral gradient as text
          colour, linking out to the developer's site in a new tab.
      ──────────────────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border py-8 text-center">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} PuzzleIt. Turn any image into a puzzle.
        </p>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-sm">
          <span className="text-muted-foreground">Built by</span>
          <a
            href="https://susie.dev" 
            target="_blank"
            rel="noopener noreferrer"
            className= "font-semibold italic transition-opacity hover:opacity-80"
            style={{
              background: "linear-gradient(to right, #FF5252, #FF8A65)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Susie.dev
          </a>
        </p>
      </footer>

    </div>
  )
}