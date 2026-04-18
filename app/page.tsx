import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Upload, Puzzle, Share2, Lock, Sparkles, ArrowRight } from "lucide-react"
import { LandingPuzzleDemo } from "@/components/landing-puzzle-demo"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/puzzit_icon.png" alt="Puzzit logo" width={36} height={36} className="rounded-xl" />
            <span className="text-xl font-bold italic font-sans text-foreground">PuzzleIt</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</Link>
            <Link href="#how-it-works" className="text-sm text-muted-foreground transition-colors hover:text-foreground">How It Works</Link>
            <Link href="/login" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Sign In</Link>
            <Link href="/signup">
              <Button className="rounded-full bg-gradient-to-r from-[#FF5252] to-[#FF8A65] text-white shadow-lg shadow-[#FF5252]/25 transition-all hover:shadow-xl hover:shadow-[#FF5252]/30">
                Get Started
              </Button>
            </Link>
          </nav>
          <Link href="/signup" className="md:hidden">
            <Button size="sm" className="rounded-full bg-gradient-to-r from-[#FF5252] to-[#FF8A65] text-white">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 py-20 md:py-32">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#FF5252]/10 to-transparent" />
        <div className="absolute left-1/4 top-20 -z-10 h-72 w-72 rounded-full bg-[#FF5252]/10 blur-3xl" />
        <div className="absolute right-1/4 bottom-20 -z-10 h-72 w-72 rounded-full bg-[#FFD54F]/10 blur-3xl" />
        <div className="container mx-auto text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#FF5252]/10 px-4 py-2 text-sm text-[#FF5252]">
            <Sparkles className="h-4 w-4" />
            <span>Upload any image. Build a puzzle. Share the fun.</span>
          </div>
          <h1 className="mx-auto mt-6 max-w-4xl font-serif text-4xl font-semibold leading-tight text-foreground md:text-6xl md:leading-tight text-balance">
            Turn Any Photo Into a{" "}
            <span className="bg-gradient-to-r from-[#FF5252] to-[#FFD54F] bg-clip-text text-transparent">
              Shareable Puzzle
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-pretty">
            Upload any image, instantly generate an interactive puzzle, and share a link for anyone to play — no app download needed.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/signup">
              <Button size="lg" className="group w-full rounded-full bg-gradient-to-r from-[#FF5252] to-[#FF8A65] px-8 text-white shadow-lg shadow-[#FF5252]/25 transition-all hover:shadow-xl hover:shadow-[#FF5252]/30 sm:w-auto">
                Start Creating
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button size="lg" variant="outline" className="w-full rounded-full border-border px-8 sm:w-auto">
                Learn More
              </Button>
            </Link>
          </div>
          <div className="mx-auto mt-16 max-w-4xl">
            <LandingPuzzleDemo />
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section id="features" className="px-4 py-20 md:py-32">
        <div className="container mx-auto">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-semibold text-foreground md:text-4xl text-balance">
              Everything You Need to Create & Share Puzzles
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Simple tools to upload, customize, and share your puzzles with anyone
            </p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            <div className="group rounded-3xl border border-border bg-card p-8 shadow-sm transition-all hover:shadow-lg">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5252] to-[#FF8A65]">
                <Upload className="h-7 w-7 text-white" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-foreground">Upload Any Image</h3>
              <p className="mt-3 text-muted-foreground">
                Drag and drop any photo — a selfie, a meme, a landscape. We support all major image formats instantly.
              </p>
            </div>
            <div className="group rounded-3xl border border-border bg-card p-8 shadow-sm transition-all hover:shadow-lg">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF8A65] to-[#FFD54F]">
                <Puzzle className="h-7 w-7 text-white" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-foreground">Customizable Puzzles</h3>
              <p className="mt-3 text-muted-foreground">
                Choose difficulty levels from easy to challenging. Perfect for all ages and skill levels.
              </p>
            </div>
            <div className="group rounded-3xl border border-border bg-card p-8 shadow-sm transition-all hover:shadow-lg">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD54F] to-[#FF8A65]">
                <Share2 className="h-7 w-7 text-white" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-foreground">Share Instantly</h3>
              <p className="mt-3 text-muted-foreground">
                Generate a secure link and share it with anyone. They play directly in the browser — no sign-up required.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────── */}
      <section id="how-it-works" className="bg-[#FF5252]/5 px-4 py-20 md:py-32">
        <div className="container mx-auto">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-semibold text-foreground md:text-4xl text-balance">
              Create Your First Puzzle in Minutes
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Three simple steps to transform any photo into an interactive experience
            </p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              { step: "01", title: "Upload Photo",   desc: "Choose any photo from your device or cloud storage" },
              { step: "02", title: "Customize",      desc: "Select difficulty, apply enhancements, and preview" },
              { step: "03", title: "Share & Play",   desc: "Get a link to share or start playing immediately" },
            ].map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5252] to-[#FFD54F] text-2xl font-bold text-white shadow-lg shadow-[#FF5252]/25">
                  {item.step}
                </div>
                <h3 className="mt-6 text-xl font-semibold text-foreground">{item.title}</h3>
                <p className="mt-3 text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="px-4 py-20 md:py-32">
        <div className="container mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FF5252] to-[#FFD54F] px-8 py-16 text-center md:px-16">
            <div className="absolute inset-0 -z-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDMwaDYwdi0ySDEweiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PC9zdmc+')] opacity-30" />
            <Lock className="mx-auto h-12 w-12 text-white/80" />
            <h2 className="mt-6 font-serif text-3xl font-semibold text-white md:text-4xl text-balance">
              Start Puzzling Today — It&apos;s Free
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">
              Join thousands of people who use PuzzIt to turn any image into a fun, shareable puzzle in seconds.
            </p>
            <Link href="/signup" className="mt-8 inline-block">
              <Button size="lg" className="rounded-full bg-white px-8 text-[#FF5252] font-semibold shadow-lg transition-all hover:bg-white/90 hover:shadow-xl">
                Create Free Account
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────────
          Updated to include "Built by Susie.dev" signature with Sunrise Coral
          gradient text, matching the auth and dashboard layout footers.
          © year auto-updates via new Date().getFullYear().
      ──────────────────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-card px-4 py-12">
        <div className="container mx-auto">

          {/* Top row — logo + nav links */}
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-2">
              <Image src="/puzzit_icon.png" alt="PuzzIt logo" width={36} height={36} className="rounded-xl" />
              <span className="text-xl font-semibold text-foreground">PuzzleIt</span>
            </div>
            <div className="flex items-center gap-8">
              <Link href="/privacy" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Privacy</Link>
              <Link href="/terms"   className="text-sm text-muted-foreground transition-colors hover:text-foreground">Terms</Link>
              <Link href="/contact" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Contact</Link>
            </div>
          </div>

          {/* Bottom row — copyright + Built by Susie.dev */}
          <div className="mt-8 flex flex-col items-center gap-1 text-center">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} PuzzleIt. Turn any image into a puzzle.
            </p>
            <p className="flex items-center gap-1.5 text-sm">
              <span className="text-muted-foreground">Built by</span>
              <a
                href="https://susie.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold transition-opacity hover:opacity-80"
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
          </div>

        </div>
      </footer>

    </div>
  )
}