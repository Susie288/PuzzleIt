"use client"

import { useState, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePuzzles } from "@/lib/puzzle-context"
import { 
  Upload, 
  Image as ImageIcon, 
  Sparkles, 
  Wand2, 
  ArrowLeft, 
  ArrowRight,
  Check,
  X
} from "lucide-react"

type Step = "upload" | "enhance" | "settings"

const difficulties = [
  { id: "easy", label: "Easy", pieces: 9, description: "3x3 grid" },
  { id: "medium", label: "Medium", pieces: 16, description: "4x4 grid" },
  { id: "hard", label: "Hard", pieces: 25, description: "5x5 grid" },
] as const

const effects = [
  { id: "none", label: "Original" },
  { id: "vivid", label: "Vivid" },
  { id: "warm", label: "Warm" },
  { id: "cool", label: "Cool" },
  { id: "vintage", label: "Vintage" },
]

// ── Sunrise Coral gradient used consistently across all active/CTA elements ──
// #FF5252 = coral red | #FF8A65 = soft orange
const coralGradient = "linear-gradient(to right, #FF5252, #FF8A65)"
const coralShadow = "0 4px 15px rgba(255, 82, 82, 0.25)"

export default function CreatePuzzlePage() {
  const router = useRouter()
  const { addPuzzle, setCurrentPuzzle } = usePuzzles()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [step, setStep] = useState<Step>("upload")
  const [image, setImage] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium")
  const [effect, setEffect] = useState("none")
  const [effectIntensity, setEffectIntensity] = useState(50)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      processFile(file)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const processFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      setImage(e.target?.result as string)
      setStep("enhance")
    }
    reader.readAsDataURL(file)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const handleCreatePuzzle = async () => {
    if (!image) return
    setIsProcessing(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    const selectedDifficulty = difficulties.find((d) => d.id === difficulty)!
    const puzzle = addPuzzle({
      title: title || "Untitled Puzzle",
      image,
      difficulty,
      pieces: selectedDifficulty.pieces,
    })
    setCurrentPuzzle(puzzle)
    setIsProcessing(false)
    router.push(`/play/${puzzle.id}`)
  }

  const getEffectStyle = () => {
    const intensity = effectIntensity / 100
    switch (effect) {
      case "vivid":
        return { filter: `saturate(${1 + intensity * 0.5}) contrast(${1 + intensity * 0.2})` }
      case "warm":
        return { filter: `sepia(${intensity * 0.3}) saturate(${1 + intensity * 0.2})` }
      case "cool":
        return { filter: `hue-rotate(${intensity * 20}deg) saturate(${1 + intensity * 0.1})` }
      case "vintage":
        return { filter: `sepia(${intensity * 0.5}) contrast(${1 - intensity * 0.1})` }
      default:
        return {}
    }
  }

  // ── Helper: is a given step already completed? ───────────────────────────
  // Used to decide whether to show the checkmark or the step number.
  const stepOrder: Step[] = ["upload", "enhance", "settings"]
  const isCompleted = (s: Step) => stepOrder.indexOf(step) > stepOrder.indexOf(s)
  const isActive = (s: Step) => step === s

  return (
    <div className="mx-auto max-w-4xl">

      {/* ── Progress Steps ───────────────────────────────────────────────────
          FIXED (×1): active step circle used oklch(...) pink gradient.
          Now uses Sunrise Coral via inline style on the active step only.
          Completed steps use bg-primary (resolves to coral via globals.css).
          Inactive steps use bg-accent (neutral tint).
      ──────────────────────────────────────────────────────────────────────── */}
      <div className="mb-8 flex items-center justify-center gap-4">
        {[
          { id: "upload" as Step, label: "Upload" },
          { id: "enhance" as Step, label: "Enhance" },
          { id: "settings" as Step, label: "Settings" },
        ].map((s, i) => (
          <div key={s.id} className="flex items-center">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all ${
                isCompleted(s.id)
                  ? "bg-primary text-white"           // completed — uses CSS token (coral)
                  : isActive(s.id)
                  ? "text-white"                       // active — coral gradient via inline style
                  : "bg-accent text-muted-foreground"  // upcoming — neutral
              }`}
              style={
                isActive(s.id)
                  ? { background: coralGradient, boxShadow: coralShadow }
                  : undefined
              }
            >
              {isCompleted(s.id) ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className="ml-2 hidden text-sm text-muted-foreground sm:inline">
              {s.label}
            </span>
            {i < 2 && <div className="ml-4 h-px w-8 bg-border sm:w-16" />}
          </div>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          STEP 1 — Upload
      ════════════════════════════════════════════════════════════════════ */}
      {step === "upload" && (
        <div className="space-y-6">
          <div className="text-center">
            <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
              Upload Your Photo
            </h1>
            <p className="mt-2 text-muted-foreground">
              Choose any photo to transform into an interactive puzzle
            </p>
          </div>

          {/* ── Drop zone ──────────────────────────────────────────────────
              FIXED (×1): upload icon circle used oklch(...) pink gradient.
              Now uses Sunrise Coral via inline style.
              Border/bg hover states use border-primary which resolves to coral.
          ──────────────────────────────────────────────────────────────── */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`group cursor-pointer rounded-3xl border-2 border-dashed p-12 text-center transition-all md:p-16 ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-card hover:border-primary/50 hover:bg-accent/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            {/* Upload icon badge — Sunrise Coral gradient */}
            <div
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full"
              style={{ background: coralGradient, boxShadow: coralShadow }}
            >
              <Upload className="h-10 w-10 text-white" />
            </div>
            <h3 className="mt-6 text-lg font-medium text-foreground">
              Drag and drop your photo here
            </h3>
            <p className="mt-2 text-muted-foreground">
              or click to browse from your device
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Supports JPG, PNG, WebP up to 10MB
            </p>
          </div>

          {/* Sample image picker — border-primary hover uses coral token */}
          <div className="space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              Or try with a sample image
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[
                "https://images.unsplash.com/photo-1529262060677-80199d3f5599?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&h=300&fit=crop",
                "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop",
              ].map((img, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setImage(img)
                    setStep("enhance")
                  }}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-transparent transition-all hover:border-primary"
                >
                  <Image
                    src={img}
                    alt={`Sample ${i + 1}`}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          STEP 2 — Enhance
      ════════════════════════════════════════════════════════════════════ */}
      {step === "enhance" && image && (
        <div className="space-y-6">
          <div className="text-center">
            <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
              Enhance Your Photo
            </h1>
            <p className="mt-2 text-muted-foreground">
              Apply optional effects before turning it into a puzzle
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Live preview */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-card shadow-lg">
              <Image
                src={image}
                alt="Preview"
                fill
                className="object-cover"
                style={getEffectStyle()}
              />
              <div className="absolute right-3 top-3 rounded-full bg-black/50 px-3 py-1 text-sm text-white backdrop-blur-sm">
                Preview
              </div>
            </div>

            {/* Controls panel */}
            <div className="space-y-6 rounded-3xl border border-border bg-card p-6">

              {/* ── Wand icon badge ───────────────────────────────────────
                  FIXED (×1): oklch(...) pink gradient → Sunrise Coral.
              ──────────────────────────────────────────────────────────── */}
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: coralGradient }}
                >
                  <Wand2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">Photo Enhancements</h3>
                  <p className="text-sm text-muted-foreground">Apply a colour effect</p>
                </div>
              </div>

              {/* Effect buttons */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Colour Effect</label>
                <div className="flex flex-wrap gap-2">
                  {effects.map((e) => (
                    // ── Active effect button ──────────────────────────────
                    // FIXED (×1): active state used oklch(...) pink gradient.
                    // Now uses Sunrise Coral via inline style when active.
                    <Button
                      key={e.id}
                      variant={effect === e.id ? "default" : "outline"}
                      onClick={() => setEffect(e.id)}
                      className={`rounded-full ${
                        effect === e.id ? "text-white border-0" : "border-border"
                      }`}
                      style={
                        effect === e.id
                          ? { background: coralGradient }
                          : undefined
                      }
                    >
                      {e.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Intensity slider — accent-primary uses coral token */}
              {effect !== "none" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-foreground">
                      Effect Intensity
                    </label>
                    <span className="text-sm text-muted-foreground">{effectIntensity}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={effectIntensity}
                    onChange={(e) => setEffectIntensity(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
              )}

              {/* Navigation buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setImage(null)
                    setStep("upload")
                  }}
                  className="flex-1 rounded-xl border-border"
                >
                  <X className="mr-2 h-4 w-4" />
                  Change Photo
                </Button>
                {/* ── Continue button ────────────────────────────────────
                    FIXED (×1): oklch(...) pink gradient → Sunrise Coral.
                ──────────────────────────────────────────────────────── */}
                <Button
                  onClick={() => setStep("settings")}
                  className="flex-1 rounded-xl text-white border-0"
                  style={{ background: coralGradient, boxShadow: coralShadow }}
                >
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          STEP 3 — Settings
      ════════════════════════════════════════════════════════════════════ */}
      {step === "settings" && image && (
        <div className="space-y-6">
          <div className="text-center">
            <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
              Final Settings
            </h1>
            <p className="mt-2 text-muted-foreground">
              Name your puzzle and choose the difficulty
            </p>
          </div>

          <div className="mx-auto max-w-lg space-y-6 rounded-3xl border border-border bg-card p-6">

            {/* Thumbnail preview */}
            <div className="relative mx-auto aspect-video w-full max-w-xs overflow-hidden rounded-2xl">
              <Image
                src={image}
                alt="Preview"
                fill
                className="object-cover"
                style={getEffectStyle()}
              />
            </div>

            {/* Puzzle title input */}
            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium text-foreground">
                Puzzle Title
              </label>
              <Input
                id="title"
                placeholder="e.g., Summer Vacation 2024"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border-border bg-input"
              />
            </div>

            {/* Difficulty selector — border-primary active state uses coral token */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">Difficulty</label>
              <div className="grid grid-cols-3 gap-3">
                {difficulties.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    className={`rounded-xl border-2 p-4 text-center transition-all ${
                      difficulty === d.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="font-medium text-foreground">{d.label}</div>
                    <div className="mt-1 text-sm text-muted-foreground">{d.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setStep("enhance")}
                className="flex-1 rounded-xl border-border"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>

              {/* ── Create puzzle button ────────────────────────────────
                  FIXED (×1): oklch(...) pink gradient → Sunrise Coral.
                  Spinner border also stays white against the coral bg.
              ──────────────────────────────────────────────────────────── */}
              <Button
                onClick={handleCreatePuzzle}
                disabled={isProcessing}
                className="flex-1 rounded-xl text-white border-0 disabled:opacity-70"
                style={{ background: coralGradient, boxShadow: coralShadow }}
              >
                {isProcessing ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Convert to Puzzle
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}